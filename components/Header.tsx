import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center space-y-3">
        <img 
          src="https://transitionsalem.com/wp-content/uploads/2022/09/Logo.jpeg" 
          alt="Transition Medical Weight Loss Logo" 
          className="h-16 object-contain"
        />
        <div className="text-center max-w-2xl">
          <h1 className="text-2xl font-bold text-[#003B5C]">Daily Nutrition Planner</h1>
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
            Healthy meal ideas designed to fit the Transition program. These meals are calorie-controlled, high in protein, and balanced. Simply adjust your preferences below and click "Generate Plan" to get started.
          </p>
        </div>
      </div>
    </header>
  );
};

export default Header;