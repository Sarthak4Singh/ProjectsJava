import React from 'react';
import ClassicTemplate from './templates/ClassicTemplate';
import ModernTemplate from './templates/ModernTemplate';
import MinimalTemplate from './templates/MinimalTemplate';

const ResumePreview = ({ data }) => {
  const renderSelectedTemplate = () => {
    switch (data?.template) {
      case 'modern':
        return <ModernTemplate data={data} />;
      case 'minimal':
        return <MinimalTemplate data={data} />;
      case 'classic':
      default:
        return <ClassicTemplate data={data} />;
    }
  };

  return (
    <div
      id="resume-print-canvas"
      className="w-full max-w-[210mm] mx-auto bg-white shadow-xl shadow-slate-900/10 ring-1 ring-slate-200 rounded-sm overflow-hidden transition-all duration-200"
    >
      {renderSelectedTemplate()}
    </div>
  );
};

export default ResumePreview;
