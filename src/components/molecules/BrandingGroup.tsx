import React from 'react';
import { LogoBox } from '../atoms/LogoBox';
import { AppTitle } from '../atoms/AppTitle';

export const BrandingGroup: React.FC = () => {
  return (
    <div className="flex items-center gap-3">
      <LogoBox />
      <AppTitle />
    </div>
  );
};
