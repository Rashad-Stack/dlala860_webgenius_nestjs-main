import React from 'react';
import ImageRenderer from '../../view/components/ImageRenderer.js';

const IconShow: React.FC<any> = (props) => (
  <ImageRenderer {...props} param="icon" alt="Icon" maxWidth={100} />
);

export default IconShow;
