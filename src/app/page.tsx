"use client";

import React, { useState } from 'react';
import GithubWordAnimator from '@/components/GithubWordAnimator';
import styles from './page.module.css';

export default function Home() {
  const [username, setUsername] = useState('');
  const [word, setWord] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && word.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <h1>GitHub Text Animator</h1>
        <p>Turn your contribution graph into a living message.</p>
        
        {!submitted ? (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label htmlFor="username">GitHub Username</label>
              <input 
                id="username"
                type="text" 
                placeholder="e.g. torvalds" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="word">Secret Word (Max 8 chars)</label>
              <input 
                id="word"
                type="text" 
                placeholder="e.g. HELLO" 
                maxLength={8}
                value={word}
                onChange={e => setWord(e.target.value)}
                required
              />
            </div>
            <button type="submit" className={styles.submitBtn}>Generate Graph</button>
          </form>
        ) : (
          <div className={styles.resultContainer}>
            <GithubWordAnimator username={username} word={word} />
            <button className={styles.resetBtn} onClick={() => setSubmitted(false)}>
              Make Another
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
