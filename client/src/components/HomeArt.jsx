import React from 'react';
import stethoscope from '../assets/stethoscope.jpg';
import padlock from '../assets/padlock.jpg';

export const StethoscopeArt = () => (
  <img className="lp-steth" src={stethoscope} width="400" height="420" alt="" loading="lazy" />
);

export const PadlockArt = () => (
  <img className="lp-lock" src={padlock} width="300" height="340" alt="" loading="lazy" />
);
