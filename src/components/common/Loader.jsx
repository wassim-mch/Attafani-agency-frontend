import React from "react";
import styled from "styled-components";
import logo from "../../assets/logo-white.svg"; // 👉 mets ton logo ici

const Loader = () => {
  return (
    <Wrapper>
      <div className="content">
        {/* Logo */}
        <img src={logo} alt="logo" className="logo" />

        {/* Loader */}
        <div className="loader" />
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  position: fixed;
  inset: 0;
  background: black;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;

  .content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 40px;
  }

  .logo {
    width: 120px;
    object-fit: contain;
    animation: fadeIn 1.2s ease-in-out;
  }

  .loader {
    width: 45px;
    height: 40px;
    background: 
      linear-gradient(#0000 calc(1*100%/6), #fff 0 calc(3*100%/6), #0000 0),
      linear-gradient(#0000 calc(2*100%/6), #fff 0 calc(4*100%/6), #0000 0),
      linear-gradient(#0000 calc(3*100%/6), #fff 0 calc(5*100%/6), #0000 0);
    background-size: 10px 400%;
    background-repeat: no-repeat;
    animation: matrix 1s infinite linear;
  }

  @keyframes matrix {
    0% {
      background-position: 0% 100%, 50% 100%, 100% 100%;
    }
    100% {
      background-position: 0% 0%, 50% 0%, 100% 0%;
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

export default Loader;