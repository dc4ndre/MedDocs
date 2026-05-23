import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  user: any = {};
  name = '';
  email = '';
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  message = '';
  errorMsg = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  sidebarOpen = false;
  currentPath = '';

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
    this.name = this.user.name;
    this.email = this.user.email;
    this.currentPath = this.router.url;
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentPath = event.urlAfterRedirects;
      }
    });
  }

  updateProfile() {
    if (!this.name) {
      this.errorMsg = 'Name is required.';
      return;
    }
    this.api.updateUser(this.user.id, {
      name: this.name,
      role: this.user.role,
      status: 'active'
    }).subscribe(() => {
      this.user.name = this.name;
      localStorage.setItem('user', JSON.stringify(this.user));
      this.message = 'Profile updated successfully!';
      this.errorMsg = '';
      this.api.addLog({ user_id: this.user.id, action: 'Updated profile' }).subscribe();
      this.cdr.detectChanges();
    });
  }

  changePassword() {
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.errorMsg = 'Please fill in all password fields.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMsg = 'New passwords do not match.';
      return;
    }
    this.api.changePassword(this.user.id, {
      oldPassword: this.oldPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: () => {
        this.message = 'Password changed successfully!';
        this.errorMsg = '';
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.api.addLog({ user_id: this.user.id, action: 'Changed password' }).subscribe();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.errorMsg = err.error?.message || 'Old password is incorrect.';
      }
    });
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.api.addLog({ user_id: user.id, action: 'Logged out' }).subscribe(() => {
      localStorage.clear();
      this.router.navigate(['/login']);
    });
  }
}