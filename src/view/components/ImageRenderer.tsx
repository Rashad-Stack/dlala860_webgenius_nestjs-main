import React from 'react';

type Props = {
  record?: any;
  param?: string; // field name in record.params
  alt?: string;
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  circle?: boolean;
  style?: React.CSSProperties;
  fallback?: string | null;
};

const ImageRenderer: React.FC<Props> = ({
  record,
  param = 'avatarUrl',
  alt,
  width,
  height,
  maxWidth = 200,
  circle = false,
  style = {},
  fallback = null,
}) => {
  const url = (record as { params?: Record<string, string> })?.params?.[
    param
  ] as string;
  const src = url || fallback;
  if (!src) return null;
  const finalStyle: React.CSSProperties = {
    maxWidth,
    width,
    height,
    objectFit: 'cover',
    borderRadius: circle ? '50%' : undefined,
    ...style,
  };
  return <img src={src} alt={alt ?? param} style={finalStyle} />;
};

export default ImageRenderer;
