import type { User } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';

const users = collection<User>(KEYS.USERS);

export const usersRepository = {
  getUsers: (): User[] => users.list(),
  saveUsers: (list: User[]) => users.save(list),
  updateUser: (user: User) => users.update(user),
};
