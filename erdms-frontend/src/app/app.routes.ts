import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Dashboard } from './components/dashboard/dashboard';
import { Users } from './components/users/users';
import { Documents } from './components/documents/documents';
import { Folders } from './components/folders/folders';
import { Logs } from './components/logs/logs';
import { Register } from './components/register/register';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { Profile } from './components/profile/profile';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'documents', component: Documents, canActivate: [authGuard] },
  { path: 'folders', component: Folders, canActivate: [authGuard] },
  { path: 'users', component: Users, canActivate: [authGuard, adminGuard] },
  { path: 'logs', component: Logs, canActivate: [authGuard, adminGuard] },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
];