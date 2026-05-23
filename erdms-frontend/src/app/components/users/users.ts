import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {
  user: any = {};
  users: any[] = [];
  message = '';
  editingUser: any = null;

  // Create User fields
  newName = '';
  newEmail = '';
  newPassword = '';
  newRole = 'user';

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
    this.loadUsers();
    this.currentPath = this.router.url;
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentPath = event.urlAfterRedirects;
      }
    });
  }

  loadUsers() {
    this.api.getUsers().subscribe((res: any) => {
      this.users = res;
      this.cdr.detectChanges();
    });
  }

  createUser() {
    if (!this.newName || !this.newEmail || !this.newPassword) {
      this.message = 'Please fill in all fields.';
      return;
    }
    this.api.register({
      name: this.newName,
      email: this.newEmail,
      password: this.newPassword,
      role: this.newRole
    }).subscribe({
      next: () => {
        this.message = 'User created successfully!';
        this.newName = '';
        this.newEmail = '';
        this.newPassword = '';
        this.newRole = 'user';
        this.loadUsers();
        this.api.addLog({ user_id: this.user.id, action: 'Created a new user' }).subscribe();
      },
      error: () => {
        this.message = 'Email already exists or creation failed.';
      }
    });
  }

  editUser(u: any) {
    this.editingUser = { ...u };
  }

  saveUser() {
    this.api.updateUser(this.editingUser.id, this.editingUser).subscribe(() => {
      this.message = 'User updated successfully!';
      this.editingUser = null;
      this.loadUsers();
      this.api.addLog({ user_id: this.user.id, action: 'Updated a user' }).subscribe();
    });
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.api.deleteUser(id).subscribe(() => {
        this.message = 'User deleted!';
        this.loadUsers();
        this.api.addLog({ user_id: this.user.id, action: 'Deleted a user' }).subscribe();
      });
    }
  }

  cancelEdit() {
    this.editingUser = null;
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