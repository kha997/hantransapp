import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useLocation, Link } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { usePermissions } from "@/contexts/PermissionsContext"
import { PERMISSIONS } from "@/utils/permissions"
import {
  LayoutDashboard,
  FileText,
  Users,
  UserCheck,
  FolderOpen,
  BarChart3,
  Settings,
  Languages,
  User,
  Briefcase
} from "lucide-react"

const mainNavItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    permissions: [PERMISSIONS.DASHBOARD_VIEW_ADMIN, PERMISSIONS.DASHBOARD_VIEW_CLIENT]
  },
  {
    title: "Orders",
    href: "/orders",
    icon: FileText,
    permissions: [PERMISSIONS.ORDERS_VIEW_ALL]
  },
  {
    title: "Clients",
    href: "/clients",
    icon: Users,
    permissions: [PERMISSIONS.CLIENTS_VIEW]
  },
  {
    title: "Contractors",
    href: "/contractors",
    icon: UserCheck,
    permissions: [PERMISSIONS.CONTRACTORS_VIEW]
  },
  {
    title: "Documents",
    href: "/documents",
    icon: FolderOpen,
    permissions: [PERMISSIONS.DOCUMENTS_VIEW_ALL, PERMISSIONS.DOCUMENTS_VIEW_OWN]
  },
  {
    title: "AI Translation",
    href: "/translate",
    icon: Languages,
    permissions: [PERMISSIONS.DOCUMENTS_VIEW_ALL]
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
    permissions: [PERMISSIONS.REPORTS_VIEW_REVENUE, PERMISSIONS.REPORTS_VIEW_CONTRACTOR, PERMISSIONS.REPORTS_VIEW_CLIENT]
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    permissions: [PERMISSIONS.SETTINGS_VIEW]
  }
]

const portalItems = [
  {
    title: "Client Portal",
    href: "/client-portal",
    icon: User,
    permissions: [PERMISSIONS.ORDERS_VIEW_OWN],
    roles: ['client']
  },
  {
    title: "Contractor Portal",
    href: "/contractor-portal",
    icon: Briefcase,
    permissions: [PERMISSIONS.ORDERS_VIEW_OWN],
    roles: ['contractor', 'translator']
  }
]

export function Sidebar() {
  const location = useLocation()
  const { user } = useAuth()
  const { hasAnyPermission } = usePermissions()

  console.log('Sidebar: Rendering sidebar for user:', {
    email: user?.email,
    role: user?.role
  });

  const isActiveRoute = (href: string) => {
    if (href === "/") {
      return location.pathname === "/"
    }
    return location.pathname.startsWith(href)
  }

  const canAccessItem = (item: any) => {
    console.log('Sidebar: Checking access for item:', {
      title: item.title,
      permissions: item.permissions,
      roles: item.roles,
      userRole: user?.role
    });

    // Check permissions
    const hasPermissions = hasAnyPermission(item.permissions);
    console.log('Sidebar: Permission check result for', item.title, ':', hasPermissions);

    if (!hasPermissions) {
      console.log('Sidebar: Access denied - no permissions for:', item.title);
      return false
    }

    // Check roles if specified
    if (item.roles && item.roles.length > 0) {
      const hasRole = item.roles.includes(user?.role);
      console.log('Sidebar: Role check for:', item.title, 'Required roles:', item.roles, 'User role:', user?.role, 'Has role:', hasRole);
      return hasRole;
    }

    console.log('Sidebar: Access granted for:', item.title);
    return true
  }

  // Count accessible items
  const accessibleMainItems = mainNavItems.filter(item => canAccessItem(item));
  const accessiblePortalItems = portalItems.filter(item => canAccessItem(item));

  console.log('Sidebar: Accessible items:', {
    mainItems: accessibleMainItems.length,
    portalItems: accessiblePortalItems.length,
    mainItemTitles: accessibleMainItems.map(item => item.title),
    portalItemTitles: accessiblePortalItems.map(item => item.title)
  });

  return (
    <div className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-30">
      <div className="flex h-16 items-center border-b border-gray-200 dark:border-gray-800 px-6">
        <Link to="/" className="flex items-center space-x-2">
          <Languages className="h-8 w-8 text-blue-600" />
          <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            HANU
          </span>
        </Link>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1">
          <div className="px-3 py-2">
            <h2 className="mb-2 px-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
              Main Navigation
            </h2>
            <div className="space-y-1">
              {mainNavItems.map((item) => {
                const canAccess = canAccessItem(item);
                console.log('Sidebar: Rendering main item:', item.title, 'Can access:', canAccess);
                
                if (!canAccess) return null

                const Icon = item.icon
                return (
                  <Button
                    key={item.href}
                    variant={isActiveRoute(item.href) ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start h-10",
                      isActiveRoute(item.href) && "bg-blue-100 text-blue-900 dark:bg-blue-900/20 dark:text-blue-100"
                    )}
                    asChild
                  >
                    <Link to={item.href} className="flex items-center">
                      <Icon className="mr-3 h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  </Button>
                )
              })}
            </div>
          </div>

          {portalItems.some(item => canAccessItem(item)) && (
            <div className="px-3 py-2">
              <h2 className="mb-2 px-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Portals
              </h2>
              <div className="space-y-1">
                {portalItems.map((item) => {
                  const canAccess = canAccessItem(item);
                  console.log('Sidebar: Rendering portal item:', item.title, 'Can access:', canAccess);
                  
                  if (!canAccess) return null

                  const Icon = item.icon
                  return (
                    <Button
                      key={item.href}
                      variant={isActiveRoute(item.href) ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start h-10",
                        isActiveRoute(item.href) && "bg-blue-100 text-blue-900 dark:bg-blue-900/20 dark:text-blue-100"
                      )}
                      asChild
                    >
                      <Link to={item.href} className="flex items-center">
                        <Icon className="mr-3 h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </Button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}