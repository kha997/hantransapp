// Define all permissions
export const PERMISSIONS = {
  // Dashboard permissions
  DASHBOARD_VIEW_ADMIN: 'dashboard.view.admin',
  DASHBOARD_VIEW_CLIENT: 'dashboard.view.client',
  
  // Order permissions
  ORDERS_VIEW_ALL: 'orders.view.all',
  ORDERS_VIEW_OWN: 'orders.view.own',
  ORDERS_CREATE: 'orders.create',
  ORDERS_UPDATE: 'orders.update',
  ORDERS_DELETE: 'orders.delete',
  
  // Client permissions
  CLIENTS_VIEW: 'clients.view',
  CLIENTS_CREATE: 'clients.create',
  CLIENTS_UPDATE: 'clients.update',
  CLIENTS_DELETE: 'clients.delete',
  
  // Contractor permissions
  CONTRACTORS_VIEW: 'contractors.view',
  CONTRACTORS_CREATE: 'contractors.create',
  CONTRACTORS_UPDATE: 'contractors.update',
  CONTRACTORS_DELETE: 'contractors.delete',
  
  // Document permissions
  DOCUMENTS_VIEW_ALL: 'documents.view.all',
  DOCUMENTS_VIEW_OWN: 'documents.view.own',
  DOCUMENTS_CREATE: 'documents.create',
  DOCUMENTS_UPDATE: 'documents.update',
  DOCUMENTS_DELETE: 'documents.delete',
  
  // Report permissions
  REPORTS_VIEW_REVENUE: 'reports.view.revenue',
  REPORTS_VIEW_CONTRACTOR: 'reports.view.contractor',
  REPORTS_VIEW_CLIENT: 'reports.view.client',
  
  // Settings permissions
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_UPDATE: 'settings.update',
};

// Define role-based permissions
const ROLE_PERMISSIONS = {
  admin: [
    PERMISSIONS.DASHBOARD_VIEW_ADMIN,
    PERMISSIONS.ORDERS_VIEW_ALL,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_DELETE,
    PERMISSIONS.CLIENTS_VIEW,
    PERMISSIONS.CLIENTS_CREATE,
    PERMISSIONS.CLIENTS_UPDATE,
    PERMISSIONS.CLIENTS_DELETE,
    PERMISSIONS.CONTRACTORS_VIEW,
    PERMISSIONS.CONTRACTORS_CREATE,
    PERMISSIONS.CONTRACTORS_UPDATE,
    PERMISSIONS.CONTRACTORS_DELETE,
    PERMISSIONS.DOCUMENTS_VIEW_ALL,
    PERMISSIONS.DOCUMENTS_CREATE,
    PERMISSIONS.DOCUMENTS_UPDATE,
    PERMISSIONS.DOCUMENTS_DELETE,
    PERMISSIONS.REPORTS_VIEW_REVENUE,
    PERMISSIONS.REPORTS_VIEW_CONTRACTOR,
    PERMISSIONS.REPORTS_VIEW_CLIENT,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
  ],
  accountant: [
    PERMISSIONS.DASHBOARD_VIEW_ADMIN,
    PERMISSIONS.ORDERS_VIEW_ALL,
    PERMISSIONS.CLIENTS_VIEW,
    PERMISSIONS.DOCUMENTS_VIEW_ALL,
    PERMISSIONS.REPORTS_VIEW_REVENUE,
    PERMISSIONS.REPORTS_VIEW_CLIENT,
  ],
  sales_manager: [
    PERMISSIONS.DASHBOARD_VIEW_ADMIN,
    PERMISSIONS.ORDERS_VIEW_ALL,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.CLIENTS_VIEW,
    PERMISSIONS.CLIENTS_CREATE,
    PERMISSIONS.CLIENTS_UPDATE,
    PERMISSIONS.CONTRACTORS_VIEW,
    PERMISSIONS.DOCUMENTS_VIEW_ALL,
    PERMISSIONS.REPORTS_VIEW_CLIENT,
    PERMISSIONS.REPORTS_VIEW_CONTRACTOR,
  ],
  contractor: [
    PERMISSIONS.DASHBOARD_VIEW_CLIENT,
    PERMISSIONS.ORDERS_VIEW_OWN,
    PERMISSIONS.DOCUMENTS_VIEW_OWN,
  ],
  translator: [
    PERMISSIONS.DASHBOARD_VIEW_CLIENT,
    PERMISSIONS.ORDERS_VIEW_OWN,
    PERMISSIONS.DOCUMENTS_VIEW_OWN,
  ],
  client: [
    PERMISSIONS.DASHBOARD_VIEW_CLIENT,
    PERMISSIONS.ORDERS_VIEW_OWN,
    PERMISSIONS.DOCUMENTS_VIEW_OWN,
  ],
};

// Get permissions for a specific role
export const getUserPermissions = (role: string): string[] => {
  console.log('getUserPermissions: Getting permissions for role:', role);
  console.log('getUserPermissions: Role type:', typeof role);
  console.log('getUserPermissions: Role raw value:', JSON.stringify(role));

  // Ensure role is a string and handle undefined/null cases
  const normalizedRole = role ? role.toLowerCase().trim() : '';
  console.log('getUserPermissions: Normalized role:', normalizedRole);

  // Additional debug logging
  console.log('getUserPermissions: Available roles in ROLE_PERMISSIONS:', Object.keys(ROLE_PERMISSIONS));
  console.log('getUserPermissions: Role exists in mapping:', normalizedRole in ROLE_PERMISSIONS);

  // Get permissions from the role permissions mapping
  const permissions = ROLE_PERMISSIONS[normalizedRole as keyof typeof ROLE_PERMISSIONS] || [];
  console.log('getUserPermissions: Found permissions:', permissions);
  console.log('getUserPermissions: Number of permissions found:', permissions.length);

  // Additional debug logging
  if (permissions.length === 0) {
    console.error('getUserPermissions: ERROR - No permissions found for role:', normalizedRole);
    console.error('getUserPermissions: This will cause authentication issues');
    console.error('getUserPermissions: Available roles:', Object.keys(ROLE_PERMISSIONS));
    console.error('getUserPermissions: Role comparison results:');
    Object.keys(ROLE_PERMISSIONS).forEach(availableRole => {
      console.error(`  - "${normalizedRole}" === "${availableRole}": ${normalizedRole === availableRole}`);
    });
  }

  return permissions;
};

// Utility functions for permission checking
export const hasPermission = (userRole: string, permission: string): boolean => {
  const userPermissions = getUserPermissions(userRole);
  return userPermissions.includes(permission);
};

export const hasAnyPermission = (userRole: string, permissions: string[]): boolean => {
  const userPermissions = getUserPermissions(userRole);
  return permissions.some(permission => userPermissions.includes(permission));
};

export const hasAllPermissions = (userRole: string, permissions: string[]): boolean => {
  const userPermissions = getUserPermissions(userRole);
  return permissions.every(permission => userPermissions.includes(permission));
};

// Route-based permission mapping
export const ROUTE_PERMISSIONS = {
  '/': [PERMISSIONS.DASHBOARD_VIEW_ADMIN, PERMISSIONS.DASHBOARD_VIEW_CLIENT],
  '/orders': [PERMISSIONS.ORDERS_VIEW_ALL],
  '/clients': [PERMISSIONS.CLIENTS_VIEW],
  '/contractors': [PERMISSIONS.CONTRACTORS_VIEW],
  '/documents': [PERMISSIONS.DOCUMENTS_VIEW_ALL, PERMISSIONS.DOCUMENTS_VIEW_OWN],
  '/translate': [PERMISSIONS.DOCUMENTS_VIEW_ALL],
  '/reports': [PERMISSIONS.REPORTS_VIEW_REVENUE, PERMISSIONS.REPORTS_VIEW_CONTRACTOR, PERMISSIONS.REPORTS_VIEW_CLIENT],
  '/settings': [PERMISSIONS.SETTINGS_VIEW],
  '/client-portal': [PERMISSIONS.ORDERS_VIEW_OWN],
  '/contractor-portal': [PERMISSIONS.ORDERS_VIEW_OWN],
};