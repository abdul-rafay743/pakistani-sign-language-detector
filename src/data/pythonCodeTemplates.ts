/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PythonScriptTemplate } from "../types";

export const PYTHON_TEMPLATES: PythonScriptTemplate[] = [
  {
    name: "1. Keypoint & Landmark Extraction",
    description: "Processes your raw PSL video folder, extracts 3D coordinates from hand joints using Google MediaPipe and OpenCV, and exports them as numerical NumPy (.npy) sequence arrays for sequential training.",
    fileName: "extract_landmarks.py",
    dependencies: ["opencv-python", "mediapipe", "numpy", "tqdm"],
    code: `import cv2
import numpy as np
import os
import mediapipe as mp
from tqdm import tqdm

# Initialize MediaPipe Hands model
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=2,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

# Configuration
DATASET_PATH = "./PSL_Dataset"  # Your Kaggle dataset directory
EXPORT_PATH = "./PSL_Extracted_Data"  # Destination for numpy features
SEQUENCE_LENGTH = 30  # Number of frames to capture per video segment

# Create export directory structure
if not os.path.exists(EXPORT_PATH):
    os.makedirs(EXPORT_PATH)

def extract_landmarks(results):
    """
    Extracts x, y, z coordinates for both hands.
    If a hand is missing, it pads with zeros to maintain dynamic shape consistency.
    Total features: 2 hands * 21 joints * 3 coordinates (x,y,z) = 126 features.
    """
    lh = np.zeros(21 * 3)
    rh = np.zeros(21 * 3)
    
    if results.multi_hand_landmarks:
        for idx, hand_landmarks in enumerate(results.multi_hand_landmarks):
            # Check hand label (Left vs Right)
            hand_type = results.multi_handedness[idx].classification[0].label
            
            # Extract 21 coordinates
            coords = np.array([[lm.x, lm.y, lm.z] for lm in hand_landmarks.landmark]).flatten()
            
            if hand_type == "Left":
                lh = coords
            else:
                rh = coords
                
    # Concatenate both left & right hands
    return np.concatenate([lh, rh])

# Process folders (each sub-folder is a class/word word in PSL)
words = [d for d in os.listdir(DATASET_PATH) if os.path.isdir(os.path.join(DATASET_PATH, d))]
print(f"Detected {len(words)} PSL vocabulary words: {words}")

for word in words:
    word_dir = os.path.join(DATASET_PATH, word)
    video_files = [f for f in os.listdir(word_dir) if f.endswith(('.mp4', '.avi', '.mov'))]
    
    # Create sub-directory for features
    os.makedirs(os.path.join(EXPORT_PATH, word), exist_ok=True)
    
    print(f"\\nProcessing word: '{word}' ({len(video_files)} videos)")
    for vid_idx, video_name in enumerate(tqdm(video_files)):
        video_path = os.path.join(word_dir, video_name)
        cap = cv2.VideoCapture(video_path)
        
        frame_features = []
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
                
            # Convert frame color space for MediaPipe (BGR to RGB)
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = hands.process(rgb_frame)
            
            # Extract feature coordinates
            landmarks = extract_landmarks(results)
            frame_features.append(landmarks)
            
        cap.release()
        
        # Consistent frame padding/trimming to SEQUENCE_LENGTH
        if len(frame_features) == 0:
            continue
            
        total_frames = len(frame_features)
        if total_frames < SEQUENCE_LENGTH:
            # Pad with the last available frame
            padding = [frame_features[-1]] * (SEQUENCE_LENGTH - total_frames)
            frame_features.extend(padding)
        elif total_frames > SEQUENCE_LENGTH:
            # Uniformly downsample the video frames
            indices = np.linspace(0, total_frames - 1, SEQUENCE_LENGTH, dtype=int)
            frame_features = [frame_features[i] for i in indices]
            
        # Save sequence as numpy array
        np_sequence = np.array(frame_features)  # Shape: (30, 126)
        save_path = os.path.join(EXPORT_PATH, word, f"seq_{vid_idx}.npy")
        np.save(save_path, np_sequence)

print("\\n✅ Landmark extraction completed! Ready for training.")
hands.close()
`
  },
  {
    name: "2. Deep Learning LSTM Model Training",
    description: "Loads the extracted sequences, builds a state-of-the-art Recurrent LSTM Neural Network in Keras, trains the sign classifier, and outputs a highly optimized model.",
    fileName: "train_lstm.py",
    dependencies: ["tensorflow", "scikit-learn", "numpy", "matplotlib"],
    code: `import numpy as np
import os
from sklearn.model_selection import train_test_split
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
from tensorflow.keras.callbacks import TensorBoard, EarlyStopping
import matplotlib.pyplot as plt

# Paths
DATA_PATH = "./PSL_Extracted_Data"
MODEL_SAVE_PATH = "psl_lstm_model.keras"

# Load vocabulary classes from folders
classes = [d for d in os.listdir(DATA_PATH) if os.path.isdir(os.path.join(DATA_PATH, d))]
class_map = {label: num for num, label in enumerate(classes)}

print(f"Loading datasets for class keys: {class_map}")

sequences, labels = [], []
for word in classes:
    word_dir = os.path.join(DATA_PATH, word)
    npy_files = [f for f in os.listdir(word_dir) if f.endswith('.npy')]
    
    for file in npy_files:
        file_path = os.path.join(word_dir, file)
        res = np.load(file_path)
        sequences.append(res)
        labels.append(class_map[word])

X = np.array(sequences)
y = to_categorical(labels).astype(int)

# Split into Train / Test splits
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.15, random_state=42, stratify=y
)

print(f"Train Shape: {X_train.shape}, Test Shape: {X_test.shape}")

# Define Sequential LSTM Network Architecture
# Input Shape is (30 frames, 126 landmark coordinates)
model = Sequential([
    LSTM(64, return_sequences=True, activation='tanh', input_shape=(30, 126)),
    Dropout(0.2),
    BatchNormalization(),
    
    LSTM(128, return_sequences=True, activation='tanh'),
    Dropout(0.2),
    BatchNormalization(),
    
    LSTM(64, return_sequences=False, activation='tanh'),
    Dropout(0.2),
    BatchNormalization(),
    
    Dense(64, activation='relu'),
    Dropout(0.3),
    Dense(len(classes), activation='softmax') # Category classification
])

# Compile model
model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['categorical_accuracy']
)

# Callbacks for robust training
early_stop = EarlyStopping(
    monitor='val_loss', 
    patience=15, 
    restore_best_weights=True
)

print("\\nStarting Recurrent Model Training...")
history = model.fit(
    X_train, y_train,
    epochs=100,
    batch_size=16,
    validation_data=(X_test, y_test),
    callbacks=[early_stop]
)

# Save the trained model
model.save(MODEL_SAVE_PATH)
print(f"\\n✅ Trained model saved successfully to {MODEL_SAVE_PATH}")

# Plotting metrics
plt.figure(figsize=(12, 4))
plt.subplot(1, 2, 1)
plt.plot(history.history['categorical_accuracy'], label='Train Accuracy')
plt.plot(history.history['val_categorical_accuracy'], label='Val Accuracy')
plt.title('Classification Accuracy')
plt.legend()

plt.subplot(1, 2, 2)
plt.plot(history.history['loss'], label='Train Loss')
plt.plot(history.history['val_loss'], label='Val Loss')
plt.title('Cross-Entropy Loss')
plt.legend()
plt.show()
`
  },
  {
    name: "3. Live Webcam sign Recognition",
    description: "Captures your local webcam and processes the frame-flow with MediaPipe, aggregates a 30-frame keypoint buffer, feeds it into your trained LSTM model, and displays real-time translations of your Pakistani Sign Language gestures on screen.",
    fileName: "live_detector.py",
    dependencies: ["opencv-python", "tensorflow", "mediapipe", "numpy"],
    code: `import cv2
import numpy as np
import mediapipe as mp
from tensorflow.keras.models import load_model
import os

# Configuration & Load Files
MODEL_PATH = "psl_lstm_model.keras"
DATA_PATH = "./PSL_Extracted_Data"  # Used to reconstruct class labels index

# Load labels in matching order to training
classes = sorted([d for d in os.listdir(DATA_PATH) if os.path.isdir(os.path.join(DATA_PATH, d))])
print(f"Loaded classifier targets: {classes}")

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(f"Model file '{MODEL_PATH}' not found. Please run training script first!")

model = load_model(MODEL_PATH)

# Setup MediaPipe
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
hands = mp_hands.Hands(
    max_num_hands=2,
    min_detection_confidence=0.7,
    min_tracking_confidence=0.7
)

def extract_landmarks(results):
    lh = np.zeros(21 * 3)
    rh = np.zeros(21 * 3)
    if results.multi_hand_landmarks:
        for idx, hand_landmarks in enumerate(results.multi_hand_landmarks):
            hand_type = results.multi_handedness[idx].classification[0].label
            coords = np.array([[lm.x, lm.y, lm.z] for lm in hand_landmarks.landmark]).flatten()
            if hand_type == "Left":
                lh = coords
            else:
                rh = coords
    return np.concatenate([lh, rh])

# Initialize real-time variables
sequence_buffer = []
sentence_display = ""
detection_threshold = 0.85

print("\\nInitializing Camera Ingress Feed... Press 'q' to Quit.")
cap = cv2.VideoCapture(0)

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break
        
    # Flip frame horizontally for natural mirror feel, convert color
    frame = cv2.flip(frame, 1)
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # Process hands
    results = hands.process(rgb_frame)
    
    # Draw hand skeletal markers on live screen
    if results.multi_hand_landmarks:
        for hand_landmarks in results.multi_hand_landmarks:
            mp_drawing.draw_landmarks(
                frame, 
                hand_landmarks, 
                mp_hands.HAND_CONNECTIONS,
                mp_drawing.DrawingSpec(color=(45, 180, 75), thickness=2, circle_radius=2),
                mp_drawing.DrawingSpec(color=(25, 25, 230), thickness=2)
            )
            
    # Extract coordinates
    landmarks = extract_landmarks(results)
    sequence_buffer.append(landmarks)
    sequence_buffer = sequence_buffer[-30:]  # Maintain sliding window of 30 frames
    
    # Predict gesture once buffer is full
    if len(sequence_buffer) == 30:
        input_data = np.expand_dims(sequence_buffer, axis=0) # Shape: (1, 30, 126)
        res = model.predict(input_data, verbose=0)[0]
        
        best_match_idx = np.argmax(res)
        confidence = res[best_match_idx]
        
        if confidence > detection_threshold:
            predicted_word = classes[best_match_idx]
            sentence_display = f"Sign: {predicted_word} ({confidence:.1%})"
        else:
            sentence_display = "Scanning gestures..."
            
    # Draw elegant prediction HUD on live video box
    cv2.rectangle(frame, (0, 0), (640, 45), (15, 15, 15), -1)
    cv2.putText(
        frame, 
        sentence_display if sentence_display else "Awaiting 30 gesture frames", 
        (15, 30), 
        cv2.FONT_HERSHEY_SIMPLEX, 
        0.8, 
        (0, 255, 120), 
        2, 
        cv2.LINE_AA
    )
    
    # Show active window
    cv2.imshow("Pakistani Sign Language Live Predictor", frame)
    
    # Press 'q' to break the loop
    if cv2.waitKey(10) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
hands.close()
print("Predictor deactivated. Thank you!")
`
  }
];
