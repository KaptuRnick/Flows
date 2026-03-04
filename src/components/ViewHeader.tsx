import React from 'react';

interface ViewHeaderProps {
  title: string;
}

export const ViewHeader: React.FC<ViewHeaderProps> = ({ title }) => {
  return (
    <div className="flex justify-between items-center">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
    </div>
  );
};
