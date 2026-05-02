import React from 'react';
import { Lock, QrCode, Maximize, Clock, CalendarDays, Hammer, LayoutDashboard, FlaskConical, Users, BookOpen, Shield, GraduationCap } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useApp, UserRole } from '@/context/AppContext';
import { Switch } from '@/components/ui/switch';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: UserRole[]; // if undefined, visible to all
}

const allItems: NavItem[] = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Secure Access', url: '/secure-access', icon: Lock },
  { title: 'QR Verification', url: '/qr-verification', icon: QrCode, roles: ['student', 'admin'] },
  { title: 'Fullscreen Mode', url: '/fullscreen', icon: Maximize, roles: ['student', 'admin'] },
  { title: 'Auto Submit', url: '/auto-submit', icon: Clock, roles: ['student', 'admin'] },
  { title: 'Scheduler', url: '/scheduler', icon: CalendarDays, roles: ['teacher', 'admin'] },
  { title: 'Exam Creation', url: '/exam-creation', icon: Hammer, roles: ['teacher', 'admin'] },
];

export default function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { demoMode, toggleDemo, isLoggedIn, currentUser } = useApp();

  const role = currentUser?.role;
  const items = allItems.filter(item => {
    if (!item.roles) return true;
    if (!isLoggedIn || !role) return true; // show all when not logged in
    return item.roles.includes(role);
  });

  const roleIcon = role === 'student' ? GraduationCap : role === 'teacher' ? BookOpen : role === 'admin' ? Shield : null;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="bg-sidebar">
        {!collapsed && (
          <div className="p-4 border-b border-sidebar-border">
            <h1 className="font-pixel text-[10px] text-primary leading-relaxed">SECURE EXAM</h1>
            <p className="text-[10px] text-muted-foreground">Forest Edition</p>
            {isLoggedIn && currentUser && (
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                {roleIcon && React.createElement(roleIcon, { className: "w-3 h-3 text-primary" })}
                <span className="capitalize text-primary font-medium">{currentUser.role}</span>
                <span>·</span>
                <span className="font-mono">{currentUser.id}</span>
              </div>
            )}
          </div>
        )}

        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground text-[10px]">MODULES</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="hover:bg-sidebar-accent/50"
                      activeClassName="bg-sidebar-accent text-primary font-medium"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span className="text-sm">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {!collapsed && (
          <div className="mt-auto p-4 border-t border-sidebar-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-accent" />
                <span className="text-xs text-muted-foreground">Demo Mode</span>
              </div>
              <Switch checked={demoMode} onCheckedChange={toggleDemo} />
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
