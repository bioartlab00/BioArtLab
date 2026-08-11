"use client";

import React, { useState, useId } from "react";
import styles from "./FeedbackWidget.module.css";

export function FeedbackWidget({
  value = "4",
  onChange,
  readonly = false
}: {
  value?: string;
  onChange?: (val: string) => void;
  readonly?: boolean;
}) {
  const [internalSelected, setInternalSelected] = useState(value);
  const uniqueId = useId();

  const selected = onChange ? value : internalSelected;
  const groupName = `feedback_${uniqueId}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (readonly) return;
    setInternalSelected(e.target.value);
    if (onChange) onChange(e.target.value);
  };

  if (readonly) {
    return (
      <div className={styles.feedback} style={{ display: 'inline-flex', pointerEvents: 'none', transform: 'scale(0.8)', transformOrigin: 'left center' }}>
        <label className={styles.angry} style={{ display: selected === "1" ? "block" : "none", margin: 0 }}>
          <input name={groupName} value="1" type="radio" checked={selected === "1"} readOnly />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}><use xlinkHref="#eye" /></svg>
            <svg className={`${styles.eye} ${styles.right}`}><use xlinkHref="#eye" /></svg>
            <svg className={styles.mouth}><use xlinkHref="#mouth" /></svg>
          </div>
        </label>
        <label className={styles.sad} style={{ display: selected === "2" ? "block" : "none", margin: 0 }}>
          <input name={groupName} value="2" type="radio" checked={selected === "2"} readOnly />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}><use xlinkHref="#eye" /></svg>
            <svg className={`${styles.eye} ${styles.right}`}><use xlinkHref="#eye" /></svg>
            <svg className={styles.mouth}><use xlinkHref="#mouth" /></svg>
          </div>
        </label>
        <label className={styles.ok} style={{ display: selected === "3" ? "block" : "none", margin: 0 }}>
          <input name={groupName} value="3" type="radio" checked={selected === "3"} readOnly />
          <div></div>
        </label>
        <label className={styles.good} style={{ display: selected === "4" ? "block" : "none", margin: 0 }}>
          <input name={groupName} value="4" type="radio" checked={selected === "4"} readOnly />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}><use xlinkHref="#eye" /></svg>
            <svg className={`${styles.eye} ${styles.right}`}><use xlinkHref="#eye" /></svg>
            <svg className={styles.mouth}><use xlinkHref="#mouth" /></svg>
          </div>
        </label>
        <label className={styles.happy} style={{ display: selected === "5" ? "block" : "none", margin: 0 }}>
          <input name={groupName} value="5" type="radio" checked={selected === "5"} readOnly />
          <div>
            <svg className={`${styles.eye} ${styles.left}`}><use xlinkHref="#eye" /></svg>
            <svg className={`${styles.eye} ${styles.right}`}><use xlinkHref="#eye" /></svg>
          </div>
        </label>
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

  return (
    <div className="flex flex-col items-center gap-6">
      <div className={styles.feedback}>
        <label className={styles.angry}>
          <input
            name={groupName}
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
            name={groupName}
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
            name={groupName}
            value="3"
            type="radio"
            checked={selected === "3"}
            onChange={handleChange}
          />
          <div></div>
        </label>

        <label className={styles.good}>
          <input
            name={groupName}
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
            name={groupName}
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
