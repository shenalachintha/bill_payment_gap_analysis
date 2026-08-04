import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-4 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 text-center text-sm">
        &copy; {new Date().getFullYear()} Lanka Electricity Company (LECO). All rights reserved. Customer Payment Gap Analytics Portal.
      </div>
    </footer>
  );
};

export default Footer;
