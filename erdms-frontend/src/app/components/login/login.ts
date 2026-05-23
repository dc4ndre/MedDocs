import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  email = '';
  password = '';
  errorMsg = '';

  constructor(private api: ApiService, private router: Router) {}

  login() {
    this.api.login({ email: this.email, password: this.password }).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.api.addLog({ user_id: res.user.id, action: 'Logged in' }).subscribe(() => {
          this.router.navigate(['/dashboard']);
        });
      },
      error: (err) => {
        if (err.status === 403) {
          this.errorMsg = err.error?.message || 'Your account has been deactivated.';
        } else {
          this.errorMsg = 'Invalid email or password!';
        }
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}