import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

const CustomBtn = ({ to = "/hotels", text = "Découvrez plus" }) => {
  return (
    <StyledWrapper>
      <Link to={to} className="learn-more">
        <span className="circle" aria-hidden="true">
          <span className="icon arrow" />
        </span>
        <span className="button-text">{text}</span>
      </Link>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .learn-more {
    position: relative;
    display: inline-block;
    cursor: pointer;
    text-decoration: none;
    width: 12rem;
    height: 3rem;
  }

  .circle {
    transition: all 0.45s cubic-bezier(0.65, 0, 0.076, 1);
    position: relative;
    display: block;
    width: 3rem;
    height: 3rem;
    background: #282936;
    border-radius: 1.625rem;
  }

  .icon {
    position: absolute;
    top: 0;
    bottom: 0;
    margin: auto;
    background: #fff;
  }

  .arrow {
    left: 0.625rem;
    width: 1.125rem;
    height: 0.125rem;
    background: none;
  }

  .arrow::before {
    position: absolute;
    content: "";
    top: -0.29rem;
    right: 0.0625rem;
    width: 0.625rem;
    height: 0.625rem;
    border-top: 0.125rem solid #fff;
    border-right: 0.125rem solid #fff;
    transform: rotate(45deg);
  }

  .button-text {
    transition: all 0.45s cubic-bezier(0.65, 0, 0.076, 1);
    position: absolute;
    top: 0;
    left: 10;
    right: 0;
    bottom: 0;
    padding: 0.75rem 0;
    margin-left: 1.85rem;
    color: #282936;
    font-weight: 700;
    text-align: center;
    text-transform: uppercase;
  }

  .learn-more:hover .circle {
    width: 110%;
  }

  .learn-more:hover .arrow {
    background: #fff;
    transform: translate(1rem, 0);
  }

  .learn-more:hover .button-text {
    color: #fff;
  }
`;

export default CustomBtn;