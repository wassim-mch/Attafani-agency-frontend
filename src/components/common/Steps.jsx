import React from "react";
import styled from "styled-components";

const Steps = ({ step }) => {
  return (
    <StyledWrapper>
      <div className="loader">

        {/* BAR PROGRESS */}
        <div
          className="bar"
          style={{ width: `${((step - 1) / 3) * 100}%` }}
        />

        {/* STEPS */}
        <div className="check-bar-container">

          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              className={`check ${step >= num ? "active" : ""}`}
            >
              {num}
            </div>
          ))}

        </div>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .loader {
    position: relative;
    background-color: #2f2f2f;
    border-radius: 1em;
    height: 8px;
    width: 100%;
    margin-bottom: 25px;
  }

  .bar {
    position: absolute;
    height: 100%;
    background-color: rgb(0, 205, 0);
    border-radius: 1em;
    transition: width 0.4s ease;
  }

  .check-bar-container {
    position: absolute;
    top: -10px;
    width: 100%;
    display: flex;
    justify-content: space-between;
  }

  .check {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #535353;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: white;
    font-weight: bold;
    transition: 0.3s;
    border: 2px solid #777;
  }

  .check.active {
    background: rgb(0, 205, 0);
    border-color: rgb(0, 205, 0);
    transform: scale(1.15);
    box-shadow: 0 0 10px rgb(0, 205, 0);
  }
`;

export default Steps;