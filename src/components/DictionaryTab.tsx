/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { PSL_DICTIONARY } from "../data/dictionary";
import { SignLanguageWord } from "../types";
import { Search, Sparkles, BookOpen, Hand, ChevronRight } from "lucide-react";

interface DictionaryTabProps {
  onSelectPracticeWord: (wordId: string) => void;
}

export default function DictionaryTab({ onSelectPracticeWord }: DictionaryTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const list = ["All"];
    PSL_DICTIONARY.forEach((item) => {
      if (!list.includes(item.category)) {
        list.push(item.category);
      }
    });
    return list;
  }, []);

  const filteredWords = useMemo(() => {
    return PSL_DICTIONARY.filter((item) => {
      const matchesSearch =
        item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.urdu.includes(searchQuery) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-6" id="dictionary-tab-root">
      {/* Header and Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            Pakistani Sign Language Reference Dictionary
          </h2>
          <p className="text-sm text-slate-400">
            Learn the hand shapes, joint setups, and motions for foundational Urdu words in PSL.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full text-emerald-400 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>{PSL_DICTIONARY.length} PSL Signs Defined</span>
        </div>
      </div>

      {/* Control Filters Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Search Input */}
        <div className="lg:col-span-4 relative">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="dictionary-search-input"
            type="text"
            placeholder="Search words, Urdu script, or motions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-sans"
          />
        </div>

        {/* Categories Horizontal Tabs */}
        <div className="lg:col-span-8 flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-500/10"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Dictionary Cards Grid */}
      {filteredWords.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWords.map((item) => (
            <div
              key={item.id}
              className="group bg-slate-900 hover:bg-slate-900/80 border border-slate-800/80 hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300"
            >
              <div className="space-y-4">
                {/* Header of card */}
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-100 group-hover:text-emerald-400 transition-colors text-base">
                      {item.word}
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      <span className="bg-slate-800 border border-slate-700/50 px-2 py-0.5 rounded text-[10px] font-mono text-slate-400 font-medium">
                        {item.category}
                      </span>
                      <span className="flex items-center gap-1 bg-slate-800/60 text-slate-300 border border-slate-700/50 px-2 py-0.5 rounded text-[10px] font-mono">
                        <Hand className="w-2.5 h-2.5 text-emerald-400" />
                        {item.handPosition}
                      </span>
                    </div>
                  </div>

                  {/* Urdu Script Bubble */}
                  <div className="text-right">
                    <span className="block text-xl font-bold text-slate-200 font-sans tracking-wide bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl group-hover:bg-slate-700/60 transition-colors">
                      {item.urdu}
                    </span>
                    <span className="inline-block mt-1 text-[10px] text-slate-500 font-mono">
                      Urdu Script
                    </span>
                  </div>
                </div>

                {/* Gesture description body */}
                <div className="bg-slate-950/50 border border-slate-850 p-3.5 rounded-xl">
                  <span className="text-[10px] text-emerald-400/80 uppercase font-mono tracking-wider block mb-1">
                    Sign Action:
                  </span>
                  <p className="text-sm text-slate-300 leading-relaxed font-sans">{item.description}</p>
                </div>

                {/* Tips block */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">
                    Correction Tips:
                  </span>
                  <p className="text-xs text-slate-400 italic">"{item.tips}"</p>
                </div>
              </div>

              {/* Action Button Footer */}
              <div className="mt-5 pt-4 border-t border-slate-800 flex justify-between items-center bg-slate-900/40">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-slate-500 font-mono">Difficulty:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold font-mono ${
                      item.difficulty === "Easy"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : item.difficulty === "Medium"
                        ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                        : "bg-red-500/10 text-red-500 border border-red-500/20"
                    }`}
                  >
                    {item.difficulty}
                  </span>
                </div>

                <button
                  onClick={() => onSelectPracticeWord(item.id)}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 border border-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-all group-hover:scale-102"
                >
                  Practice Sign
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 p-12 text-center rounded-2xl space-y-3">
          <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="font-semibold text-slate-300 text-base">No Matching Signs Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            We couldn't find any dictionary entries matching "{searchQuery}". Try typing in alphabets or another category filter.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="text-xs text-emerald-400 hover:underline hover:text-emerald-300 pt-1 font-medium"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
