import React from 'react';

export const LeftPanel: React.FC = () => {
  return (
    <div className="left-panel">
      <div className="illustration-container">
        {/* Flat style vector illustration representing login/security */}
        <svg
          className="illustration-svg"
          viewBox="0 0 300 250"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background circle */}
          <circle cx="150" cy="125" r="90" fill="#FFFFFF" fillOpacity="0.1" />
          
          {/* Main Monitor/Dashboard */}
          <rect x="50" y="50" width="200" height="130" rx="8" fill="#FFFFFF" fillOpacity="0.95" />
          <rect x="58" y="58" width="184" height="114" rx="4" fill="#DFEBFE" />
          
          {/* Monitor Stand */}
          <path d="M135 180 L165 180 L170 205 L130 205 Z" fill="#FFFFFF" fillOpacity="0.8" />
          <rect x="110" y="205" width="80" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.95" />
          
          {/* Dashboard contents */}
          {/* Top Bar */}
          <rect x="66" y="66" width="30" height="8" rx="2" fill="#0065FB" />
          <circle cx="218" cy="70" r="4" fill="#0065FB" />
          <circle cx="228" cy="70" r="4" fill="#0065FB" />
          
          {/* Graph lines */}
          <path
            d="M70 140 L100 120 L130 135 L160 105 L190 125 L220 95"
            stroke="#0065FB"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="220" cy="95" r="5" fill="#003CA0" />
          
          {/* Abstract security shield overlay */}
          <g filter="drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15))">
            <path
              d="M150 100 L185 115 C185 138 170 155 150 160 C130 155 115 138 115 115 Z"
              fill="#0065FB"
            />
            {/* White checkmark in shield */}
            <path
              d="M135 130 L145 140 L165 120"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
