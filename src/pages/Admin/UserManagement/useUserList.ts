import { useState, useEffect, useCallback, useMemo } from 'react';
import { db } from '../../../db/database';
import type { User, UserRole } from '../../../types';
import { useAuth } from '../../../context/AuthContext';

export type CategoryTab = 'ALL' | 'STUDENT' | 'INSTRUCTOR' | 'GUARDIAN' | 'MANAGEMENT' | 'ADMIN';

/** Perfis de cada categoria */
export const CATEGORY_ROLES: Record<CategoryTab, UserRole[] | null> = {
  ALL: null,
  STUDENT: ['STUDENT'],
  INSTRUCTOR: ['INSTRUCTOR'],
  GUARDIAN: ['GUARDIAN'],
  MANAGEMENT: ['COORDINATOR', 'DIRECTOR'],
  ADMIN: ['ADMIN', 'MAINTENANCE'],
};

const inCategory = (user: User, category: CategoryTab) => CATEGORY_ROLES[category]?.includes(user.role) ?? true;

/** Lista de contas com categoria, busca, filtro de turma e paginação. */
export function useUserList() {
  const { currentUser, refreshUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<CategoryTab>('STUDENT');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const loadUsers = useCallback(() => {
    setUsers(db.getUsers());
    refreshUser();
  }, [refreshUser]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, selectedClassFilter, itemsPerPage]);

  const availableClasses = useMemo(() => {
    const set = new Set<string>();
    users.forEach(u => {
      if (u.schoolClass) set.add(u.schoolClass);
    });
    return Array.from(set).sort();
  }, [users]);

  const counts = useMemo(() => Object.fromEntries(
    (Object.keys(CATEGORY_ROLES) as CategoryTab[]).map(c => [c, users.filter(u => inCategory(u, c)).length])
  ) as Record<CategoryTab, number>, [users]);

  const isStudentOnlyMode = currentUser?.role === 'INSTRUCTOR' || activeTab === 'STUDENT';

  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return users.filter(u => {
      if (!inCategory(u, isStudentOnlyMode ? 'STUDENT' : activeTab)) return false;
      if (selectedClassFilter !== 'ALL' && u.schoolClass !== selectedClassFilter) return false;
      return !q || [u.name, u.email, u.registrationId, u.schoolClass].some(v => v?.toLowerCase().includes(q));
    });
  }, [users, activeTab, searchQuery, selectedClassFilter, isStudentOnlyMode]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  return {
    users, loadUsers, counts, isStudentOnlyMode, filteredUsers, paginatedUsers,
    filters: { activeTab, setActiveTab, searchQuery, setSearchQuery, selectedClassFilter, setSelectedClassFilter, itemsPerPage, setItemsPerPage, availableClasses },
    paging: { currentPage, setCurrentPage, totalPages, startIndex, itemsPerPage, total: filteredUsers.length },
  };
}

export type UserFilterState = ReturnType<typeof useUserList>['filters'];
