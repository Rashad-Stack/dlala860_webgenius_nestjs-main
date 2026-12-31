import React from 'react';
import { Navigation } from '@adminjs/design-system';
import { ResourceJSON, useNavigationResources } from 'adminjs';

const SidebarResourceSection: React.FC<{ resources: ResourceJSON[] }> = ({
  resources,
}) => {
  const elements = useNavigationResources(resources);
  return <Navigation elements={elements} />;
};

export default SidebarResourceSection;
