import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className = '', hover = false }: CardProps) {
  return (
    <div
      className={`bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-sm ${
        hover
          ? 'transition-all duration-200 hover:shadow-md hover:border-gray-600'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
