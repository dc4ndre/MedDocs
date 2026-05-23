import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const userStr = localStorage.getItem('user');

  if (userStr) {
    const user = JSON.parse(userStr);
    if (user.role === 'admin') {
      return true;
    }
  }

  router.navigate(['/dashboard']);
  return false;
};