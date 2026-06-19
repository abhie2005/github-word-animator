"use client";

import React, { useState, useEffect } from 'react';
import styles from './GithubWordAnimator.module.css';
import { pixelFont } from '@/utils/pixelFont';

interface GithubWordAnimatorProps {
  username: string;
  word: string;
}

export default function GithubWordAnimator({ username, word }: GithubWordAnimatorProps) {
  const [githubData, setGithubData] = useState<number[]>([]);
  const [wordData, setWordData] = useState<number[]>([]);
  const [currentState, setCurrentState] = useState<'github' | 'word'>('github');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      let dataLevels: number[] = [];
      try {
        const res = await fetch(`/api/github?username=${username}`);
        if (res.ok) {
          const json = await res.json();
          dataLevels = json.levels;
        } else {
          // Fallback
          dataLevels = Array.from({ length: 371 }, () => Math.random() > 0.8 ? Math.floor(Math.random() * 4) + 1 : 0);
        }
      } catch (err) {
        dataLevels = Array.from({ length: 371 }, () => Math.random() > 0.8 ? Math.floor(Math.random() * 4) + 1 : 0);
      }
      
      if (active) {
        setGithubData(dataLevels);
        generateWordData(word);
        setLoading(false);
      }
    }
    
    loadData();

    return () => { active = false; };
  }, [username, word]);

  const generateWordData = (text: string) => {
    const width = 53;
    const height = 7;
    const shortText = text.substring(0, 8).toUpperCase();
    
    // Calculate total width of text (each char is 3 cols + 1 col spacing)
    const textWidth = shortText.length * 4 - 1; 
    const startCol = Math.floor((width - textWidth) / 2);
    // 5px tall font centered in 7px height -> startRow = 1
    const startRow = 1;

    const newWordData = new Array(width * height).fill(0);
    const endCol = startCol + textWidth - 1;
    
    // Fill with noise background ONLY if outside the padding zone
    for (let r = 0; r < height; r++) {
        for (let c = 0; c < width; c++) {
            // Check if column is at least 3 boxes away from the text bounding box
            if (c <= startCol - 3 || c >= endCol + 3) {
                const faint = Math.random();
                const index = r * width + c;
                if (faint > 0.95) newWordData[index] = 2;
                else if (faint > 0.8) newWordData[index] = 1;
            }
        }
    }

    // Overlay text
    for (let i = 0; i < shortText.length; i++) {
        const char = shortText[i];
        const charMatrix = pixelFont[char] || pixelFont[' '];
        
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 3; c++) {
                if (charMatrix[r][c] === 1) {
                    const col = startCol + (i * 4) + c;
                    const row = startRow + r;
                    if (col >= 0 && col < width && row >= 0 && row < height) {
                        const index = row * width + col;
                        newWordData[index] = 4;
                    }
                }
            }
        }
    }
    
    setWordData(newWordData);
  };

  useEffect(() => {
    if (loading) return;
    
    // Trigger the word state shortly after load to see the animation
    const timeout = setTimeout(() => {
        setCurrentState('word');
    }, 2000);

    const interval = setInterval(() => {
      setCurrentState(prev => prev === 'github' ? 'word' : 'github');
    }, 7000); 
    
    return () => {
        clearInterval(interval);
        clearTimeout(timeout);
    };
  }, [loading]);

  if (loading) {
      return (
        <div className={styles.container}>
            <div style={{ color: 'var(--github-3)', fontFamily: 'monospace', fontSize: '14px' }}>
                Fetching contributions...
            </div>
        </div>
      );
  }

  const currentData = currentState === 'github' ? githubData : wordData;

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {currentData.map((level, index) => {
          const col = index % 53;
          const isWordState = currentState === 'word';
          // Sweep in from left to right, sweep out from right to left
          const delay = isWordState ? col * 0.04 : (52 - col) * 0.04;
          const levelClass = isWordState ? styles[`wordLevel-${level}`] : styles[`level-${level}`];

          return (
            <div 
              key={index} 
              className={`${styles.cell} ${levelClass}`}
              style={{ transitionDelay: `${delay}s` }}
            />
          );
        })}
      </div>
    </div>
  );
}
