import { ComponentLoader } from 'adminjs';
import { join } from 'path';

export const componentLoader = new ComponentLoader();

const Components = {
  Dashboard: componentLoader.add(
    'Dashboard',
    join(process.cwd(), 'src', 'view', 'dashboard', 'index.tsx'),
  ),
  SubscriptionPage: componentLoader.add(
    'SubscriptionPage',
    join(process.cwd(), 'src', 'view', 'pages', 'subscription-page.tsx'),
  ),
  SidebarResourceSection: componentLoader.override(
    'SidebarResourceSection',
    join(
      process.cwd(),
      'src',
      'view',
      'layout',
      'sidebar-resource-section.tsx',
    ),
  ),
  SidebarFooter: componentLoader.override(
    'SidebarFooter',
    join(process.cwd(), 'src', 'view', 'layout', 'sidebar-footer.tsx'),
  ),
  TopBar: componentLoader.override(
    'TopBar',
    join(process.cwd(), 'src', 'view', 'layout', 'top-bar.tsx'),
  ),
  RelationShow: componentLoader.add(
    'RelationShow',
    join(process.cwd(), 'src', 'admin', 'components', 'relation-show.tsx'),
  ),
  CreatePlanForm: componentLoader.add(
    'CreatePlanForm',
    join(process.cwd(), 'src', 'view', 'components', 'CreatePlanForm.tsx'),
  ),
  CreateRoomForm: componentLoader.add(
    'CreateRoomForm',
    join(process.cwd(), 'src', 'view', 'components', 'CreateRoomForm.tsx'),
  ),
  AvatarShow: componentLoader.add(
    'AvatarShow',
    // '../../admin/components/avatar-show.tsx',
    join(process.cwd(), 'src', 'admin', 'components', 'avatar-show.tsx'),
  ),
  FlagShow: componentLoader.add(
    'FlagShow',
    // '../../admin/components/flag-show.tsx',
    join(process.cwd(), 'src', 'admin', 'components', 'flag-show.tsx'),
  ),
  IconShow: componentLoader.add(
    'IconShow',
    // '../../admin/components/icon-show.tsx',
    join(process.cwd(), 'src', 'admin', 'components', 'icon-show.tsx'),
  ),
  AchievementCriteriaEdit: componentLoader.add(
    'AchievementCriteriaEdit',
    join(
      process.cwd(),
      'src',
      'view',
      'components',
      'AchievementCriteriaEdit.tsx',
    ),
  ),
};

export default Components;
