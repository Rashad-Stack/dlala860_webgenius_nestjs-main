import React from 'react';
import ImageRenderer from '../../view/components/ImageRenderer.js';

const AvatarShow: React.FC<any> = (props) => (
  <ImageRenderer
    {...props}
    param="avatarUrl"
    alt="Avatar"
    maxWidth={200}
    circle
  />
);

export default AvatarShow;
