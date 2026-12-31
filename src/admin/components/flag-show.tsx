import React from 'react';
import ImageRenderer from '../../view/components/ImageRenderer.js';

const FlagShow: React.FC<any> = (props) => (
  <ImageRenderer
    {...props}
    param="countryFlag"
    alt="Country Flag"
    maxWidth={100}
  />
);

export default FlagShow;
