/**
 * Mock Admin Service
 * Purpose: User and system administration (R1 - localStorage)
 */
import { User, UserRole, UserStatus, UserFormData, WeightingRule, AuditLogEntry } from '../types/admin';

const USERS_KEY = 'obir_users';
const WEIGHTING_KEY = 'obir_weighting_rules';
const AUDIT_KEY = 'obir_audit_log';

const getUsersFromStorage = (): User[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveUsersToStorage = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const getWeightingFromStorage = (): WeightingRule[] => {
  const data = localStorage.getItem(WEIGHTING_KEY);
  return data ? JSON.parse(data) : getDefaultWeighting();
};

const saveWeightingToStorage = (rules: WeightingRule[]) => {
  localStorage.setItem(WEIGHTING_KEY, JSON.stringify(rules));
};

const getAuditLogFromStorage = (): AuditLogEntry[] => {
  const data = localStorage.getItem(AUDIT_KEY);
  return data ? JSON.parse(data) : [];
};

const saveAuditLogToStorage = (logs: AuditLogEntry[]) => {
  localStorage.setItem(AUDIT_KEY, JSON.stringify(logs));
};

const addAuditEntry = (userId: string, userName: string, action: string, entityType: string, entityId: string, details: string) => {
  const logs = getAuditLogFromStorage();
  logs.push({
    id: `audit-${Date.now()}`,
    userId,
    userName,
    action,
    entityType,
    entityId,
    details,
    timestamp: new Date(),
  });
  saveAuditLogToStorage(logs);
};

const getDefaultWeighting = (): WeightingRule[] => [
  { id: 'w1', domain: 'Mental Health', weight: 0.30, tier: 'Tier 1', updatedBy: 'System', updatedAt: new Date() },
  { id: 'w2', domain: 'Physical Health', weight: 0.25, tier: 'Tier 1', updatedBy: 'System', updatedAt: new Date() },
  { id: 'w3', domain: 'Social Support', weight: 0.20, tier: 'Tier 1', updatedBy: 'System', updatedAt: new Date() },
  { id: 'w4', domain: 'Housing Stability', weight: 0.15, tier: 'Tier 1', updatedBy: 'System', updatedAt: new Date() },
  { id: 'w5', domain: 'Financial Independence', weight: 0.10, tier: 'Tier 1', updatedBy: 'System', updatedAt: new Date() },
];

export const adminService = {
  // User Management
  getUsers: async (): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return getUsersFromStorage();
  },

  getUserById: async (id: string): Promise<User | null> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const users = getUsersFromStorage();
    return users.find(u => u.id === id) || null;
  },

  createUser: async (userData: UserFormData): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const users = getUsersFromStorage();
    
    const newUser: User = {
      id: `user-${Date.now()}`,
      ...userData,
      organizationName: 'Organization ' + userData.organizationId,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    users.push(newUser);
    saveUsersToStorage(users);
    
    addAuditEntry('current-user', 'Current User', 'Created user', 'user', newUser.id, `Created user ${newUser.email}`);
    
    return newUser;
  },

  updateUser: async (id: string, userData: Partial<UserFormData>): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const users = getUsersFromStorage();
    const index = users.findIndex(u => u.id === id);
    
    if (index === -1) throw new Error('User not found');
    
    const user = users[index];
    if (!user) throw new Error('User not found');
    
    const updated = {
      ...user,
      ...userData,
      updatedAt: new Date(),
    };
    
    users[index] = updated;
    saveUsersToStorage(users);
    
    addAuditEntry('current-user', 'Current User', 'Updated user', 'user', id, `Updated user ${updated.email}`);
    
    return updated;
  },

  toggleUserStatus: async (id: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const users = getUsersFromStorage();
    const index = users.findIndex(u => u.id === id);
    
    if (index === -1) throw new Error('User not found');
    
    const user = users[index];
    if (!user) throw new Error('User not found');
    
    user.status = user.status === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE;
    user.updatedAt = new Date();
    
    saveUsersToStorage(users);
    
    addAuditEntry('current-user', 'Current User', `${user.status === UserStatus.ACTIVE ? 'Activated' : 'Deactivated'} user`, 'user', id, `Changed status to ${user.status}`);
    
    return user;
  },

  // Weighting Configuration
  getWeightingRules: async (): Promise<WeightingRule[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return getWeightingFromStorage();
  },

  updateWeightingRule: async (id: string, weight: number): Promise<WeightingRule> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const rules = getWeightingFromStorage();
    const index = rules.findIndex(r => r.id === id);
    
    if (index === -1) throw new Error('Weighting rule not found');
    
    const rule = rules[index];
    if (!rule) throw new Error('Weighting rule not found');
    
    rule.weight = weight;
    rule.updatedBy = 'Current User';
    rule.updatedAt = new Date();
    
    saveWeightingToStorage(rules);
    
    addAuditEntry('current-user', 'Current User', 'Updated weighting', 'weighting', id, `Updated ${rule.domain} weight to ${weight}`);
    
    return rule;
  },

  // Audit Log
  getAuditLog: async (filters?: any): Promise<AuditLogEntry[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    let logs = getAuditLogFromStorage();
    
    if (filters?.action) {
      logs = logs.filter(log => log.action.toLowerCase().includes(filters.action.toLowerCase()));
    }
    if (filters?.entityType) {
      logs = logs.filter(log => log.entityType === filters.entityType);
    }
    
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },
};
