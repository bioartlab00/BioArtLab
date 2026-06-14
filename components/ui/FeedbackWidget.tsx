"use client";

import React, { useState } from "react";
import styles from "./FeedbackWidget.module.css";

export function FeedbackWidget() {
  const [selected, setSelected] = useState("4"); // default to "good"

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelected(e.target.value);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className={styles.feedback}>
        <label className={styles.angry}>
          <input
            name="feedback"
            value="1"
            type="radio"
            checked={selected === "1"}
            onChange={handleChange}
          />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={`${styles.eye} ${styles.right}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={styles.mouth}>
              <use xlinkHref="#mouth" />
            </svg>
          </div>
        </label>

        <label className={styles.sad}>
          <input
            name="feedback"
            value="2"
            type="radio"
            checked={selected === "2"}
            onChange={handleChange}
          />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={`${styles.eye} ${styles.right}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={styles.mouth}>
              <use xlinkHref="#mouth" />
            </svg>
          </div>
        </label>

        <label className={styles.ok}>
          <input
            name="feedback"
            value="3"
            type="radio"
            checked={selected === "3"}
            onChange={handleChange}
          />
          <div></div>
        </label>

        <label className={styles.good}>
          <input
            name="feedback"
            value="4"
            type="radio"
            checked={selected === "4"}
            onChange={handleChange}
          />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={`${styles.eye} ${styles.right}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={styles.mouth}>
              <use xlinkHref="#mouth" />
            </svg>
          </div>
        </label>

        <label className={styles.happy}>
          <input
            name="feedback"
            value="5"
            type="radio"
            checked={selected === "5"}
            onChange={handleChange}
          />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}>
              <use xlinkHref="#eye" />
            </svg>
            <svg className={`${styles.eye} ${styles.right}`}>
              <use xlinkHref="#eye" />
            </svg>
          </div>
        </label>
      </div>

      <svg style={{ display: "none" }} xmlns="http://www.w3.org/2000/svg">
        <symbol id="eye" viewBox="0 0 7 4" xmlns="http://www.w3.org/2000/svg">
          <path d="M1,1 C1.83333333,2.16666667 2.66666667,2.75 3.5,2.75 C4.33333333,2.75 5.16666667,2.16666667 6,1"></path>
        </symbol>
        <symbol id="mouth" viewBox="0 0 18 7" xmlns="http://www.w3.org/2000/svg">
          <path d="M1,5.5 C3.66666667,2.5 6.33333333,1 9,1 C11.6666667,1 14.3333333,2.5 17,5.5"></path>
        </symbol>
      </svg>
    </div>
  );
}
