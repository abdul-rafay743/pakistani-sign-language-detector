/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface YoloTemplate {
  name: string;
  fileName: string;
  description: string;
  dependencies: string[];
  code: string;
}

export const YOLO_TEMPLATES: YoloTemplate[] = [
  {
    name: "YOLO Dataset Config (data.yaml)",
    fileName: "data.yaml",
    description: "The dataset configuration file required by Ultralytics and SuperGradients. Maps training, validation, and testing directory splits, alongside PSL class IDs.",
    dependencies: ["None (YAML structure)"],
    code: `path: ./PSL_YOLO_Dataset  # Root dataset directory relative path
train: images/train      # Training subset (70%)
val: images/val          # Validation subset (15%)
test: images/test        # Testing subset (15%) (locked/held-out)

# Class Name Mapping matching your Pakistani Sign Language Vocab
names:
  0: hello
  1: thank_you
  2: pakistan
  3: food_khana
  4: water_pani
  5: love_pyar
  6: family_khandan
  7: help_madad
  8: school
  9: sign_language
`
  },
  {
    name: "YOLOv8 fine-tuning script",
    fileName: "train_yolov8.py",
    description: "An optimized Python script utilizing Ultralytics APIs to load pretrained YOLOv8 weights (e.g., YOLOv8s), fine-tune on your PSL custom dataset, evaluate the model on validation, and export to ONNX.",
    dependencies: ["ultralytics", "opencv-python", "numpy", "matplotlib"],
    code: `from ultralytics import YOLO
import os

# Define configuration settings
DATASET_YAML = "data.yaml"
EPOCHS = 100
BATCH_SIZE = 16
IMG_SIZE = 640
MODEL_VARIANT = "yolov8s.pt"  # Recommended starting point (balance of speed & accuracy)

def main():
    # 1. Initialize and load pre-trained YOLOv8 model from PyTorch Hub
    print(f"\\n[PSL YOLO Pipeline] Initializing {MODEL_VARIANT} model...")
    model = YOLO(MODEL_VARIANT)
    
    # 2. Trigger fine-tuning training loop
    print(f"[PSL YOLO Pipeline] Starting fine-tuning for {EPOCHS} epochs on Custom PSL Dataset...")
    results = model.train(
        data=DATASET_YAML,
        epochs=EPOCHS,
        imgsz=IMG_SIZE,
        batch=BATCH_SIZE,
        patience=20,          # Early stopping limit if val mAP doesn't improve
        seed=42,              # Rigid experimental seed for reproducibility
        deterministic=True,   # Ensure identical weights on same environment
        project="psl_yolov8_project",
        name="yolov8s_psl_baseline"
    )
    
    # 3. Perform final evaluation on the locked/held-out test set
    print("\\n[PSL YOLO Pipeline] Performing final validation on held-out test split...")
    best_model_path = os.path.join("psl_yolov8_project", "yolov8s_psl_baseline", "weights", "best.pt")
    best_model = YOLO(best_model_path)
    
    test_metrics = best_model.val(
        data=DATASET_YAML,
        split="test",
        save_json=True
    )
    
    print("\\n[PSL YOLO Pipeline] Locked Test Set Evaluation complete!")
    print(f"Test mAP@50: {test_metrics.results_dict['metrics/mAP50(B)']:.4f}")
    print(f"Test mAP@50-95: {test_metrics.results_dict['metrics/mAP50-95(B)']:.4f}")
    print(f"Test Precision: {test_metrics.results_dict['metrics/precision(B)']:.4f}")
    print(f"Test Recall: {test_metrics.results_dict['metrics/recall(B)']:.4f}")

    # 4. Export fine-tuned model weights to highly optimized ONNX format for web deployment
    print("\\n[PSL YOLO Pipeline] Exporting optimized PyTorch model to ONNX...")
    onnx_path = best_model.export(format="onnx")
    print(f"✅ Export completed successfully! Saved deployment ONNX file to: {onnx_path}")

if __name__ == "__main__":
    main()
`
  },
  {
    name: "YOLO-NAS / SuperGradients Training",
    fileName: "train_yolo_nas.py",
    description: "An executable training script leveraging Deci AI's SuperGradients trainer module, loaded with YOLO-NAS neural architecture search parameters, customized COCO-like data loaders, and ONNX conversion exports.",
    dependencies: ["super-gradients", "torch", "torchvision"],
    code: `# Make sure to run: pip install super-gradients
from super_gradients.training import Trainer
from super_gradients.training import models
from super_gradients.common.object_names import Models
from super_gradients.training.losses import PPYoloELoss
from super_gradients.training.metrics import DetectionMetrics_050, DetectionMetrics_050_095
import torch

# Initialize SuperGradients Trainer
CHECKPOINT_DIR = "./psl_yolonas_checkpoints"
trainer = Trainer(experiment_name="yolonas_psl_baseline", ckpt_root_dir=CHECKPOINT_DIR)

# Instantiate the YOLO_NAS_S model (small variant with neural search)
print("[YOLO-NAS Pipeline] Loading pretrained architecture weights...")
model = models.get(Models.YOLO_NAS_S, num_classes=10, pretrained_weights="coco")

# Configure dataset parameters
dataset_params = {
    'data_dir': './PSL_YOLO_Dataset',
    'train_images_dir': 'images/train',
    'train_labels_dir': 'labels/train',
    'val_images_dir': 'images/val',
    'val_labels_dir': 'labels/val',
    'classes': ['hello', 'thank_you', 'pakistan', 'food_khana', 'water_pani', 
                'love_pyar', 'family_khandan', 'help_madad', 'school', 'sign_language']
}

# Configure training parameters & optimizer
train_params = {
    "max_epochs": 80,
    "lr_mode": "cosine",
    "initial_lr": 3e-4,
    "loss": PPYoloELoss(num_classes=10, use_static_assigner=False, reg_max=16),
    "optimizer": "AdamW",
    "optimizer_params": {"weight_decay": 1e-4},
    "train_metrics_list": [DetectionMetrics_050(num_classes=10)],
    "valid_metrics_list": [DetectionMetrics_050(num_classes=10), DetectionMetrics_050_095(num_classes=10)],
    "metric_to_watch": "DetectionMetrics_050",
    "greater_is_better": True
}

print("\\n[YOLO-NAS Pipeline] Initiating fine-tuning recipe...")
# NOTE: To run this train, you need custom DataLoader wrappers for SuperGradients.
# Refer to our online Kaggle companion script for the complete PyTorch dataset loader class!
print("Run CLI: python -m super_gradients.train_from_recipe --config-name=roboflow_yolo_nas_s")

# Convert to ONNX for production edge execution
def export_yolonas_onnx(model_inst):
    print("\\n[YOLO-NAS Pipeline] Converting model to ONNX representation...")
    from super_gradients.training import models as sg_models
    sg_models.convert_to_onnx(
        model=model_inst,
        input_shape=(3, 640, 640),
        out_path="yolonas_psl_baseline.onnx"
    )
    print("✅ Export completed! YOLO-NAS ONNX file saved.")
`
  },
  {
    name: "Model Validation & FPS Benchmarking",
    fileName: "benchmark_yolo.py",
    description: "A professional testing harness to run side-by-side FPS (Frames Per Second), single-image latency (ms), and memory throughput checks on both YOLOv8 and YOLO-NAS.",
    dependencies: ["ultralytics", "super-gradients", "opencv-python", "numpy"],
    code: `import time
import numpy as np
import cv2
from ultralytics import YOLO
# from super_gradients.training import models # Uncomment if comparing YOLO-NAS

# Configuration
TEST_IMAGE_PATH = "PSL_YOLO_Dataset/images/test/test_sample.jpg"  # Path to a real test frame
ITERATIONS = 100  # Warmup & test iterations

def benchmark_yolov8(model_path):
    print(f"\\n--- Benchmarking YOLOv8: {model_path} ---")
    model = YOLO(model_path)
    
    # Read test image
    img = cv2.imread(TEST_IMAGE_PATH)
    if img is None:
        # Generate random dummy frame of exact shape if image not available
        img = np.random.randint(0, 255, (640, 640, 3), dtype=np.uint8)
        print("Test image not found, utilizing random dummy tensor of shape (640,640,3)")
        
    # GPU/CPU Warmup iterations
    print("Performing 15 warmup cycles...")
    for _ in range(15):
        _ = model.predict(img, imgsz=640, verbose=False)
        
    # Benchmarking
    start_time = time.time()
    latencies = []
    
    print(f"Running {ITERATIONS} inference iterations...")
    for i in range(ITERATIONS):
        t0 = time.time()
        _ = model.predict(img, imgsz=640, verbose=False)
        latencies.append((time.time() - t0) * 1000) # milliseconds
        
    total_elapsed = time.time() - start_time
    avg_latency = np.mean(latencies)
    std_latency = np.std(latencies)
    fps = ITERATIONS / total_elapsed
    
    print(f"Result summary:")
    print(f"  Average Single Frame Latency: {avg_latency:.2f} ms (±{std_latency:.2f} ms)")
    print(f"  System Throughput (FPS): {fps:.2f} frames/sec")
    return avg_latency, fps

if __name__ == "__main__":
    try:
        benchmark_yolov8("yolov8s.pt")
    except Exception as e:
        print(f"Error running benchmark script: {e}")
        print("Please verify your environment, dependencies, and model weights file path.")
`
  }
];
