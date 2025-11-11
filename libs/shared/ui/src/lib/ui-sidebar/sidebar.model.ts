export interface ISidebarSection {
  name: string;
  children: ISidebarItem[];
}

export interface ISidebarItem {
  name: string;
  icon: string;
  routerLink: string;
  permissions: string | string[];
  isAdmin?: boolean;
}
