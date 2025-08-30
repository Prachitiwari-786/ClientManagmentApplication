import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'

@Component({
  selector: 'app-clientlogin',
  standalone: false,
  templateUrl: './clientlogin.html',
  styleUrl: './clientlogin.css'
})
export class Clientlogin {

  email: string = '';
  password: string = '';
  successMessage: string = '';
  failedMessage: string = '';

  constructor(private http: HttpClient, private router: Router) {

  }

  login(loginForm: any) {

    // Prevent submission if form is invalid
    if (loginForm.invalid) {
      this.failedMessage = 'Please input valid credentials for login';
      return;
    }

    const loginData = {
      email: this.email,
      password: this.password
    };
    console.log("username password ", this.email, this.password);

    if (loginForm.valid) {
      this.http.post('http://localhost:3000/checkcredentials', loginData)
        .subscribe(
          (response: any) => {
            this.successMessage = response.message;
            console.log('Full login response:', response);
            console.log('success login message: ' + this.successMessage);
            if (response.success) {
              sessionStorage.setItem('userEmail', this.email); // persists until browser/tab is closed
              console.log("email from session storage :- " + sessionStorage.getItem('userEmail'));
              this.successMessage = 'Login successful!';
              this.failedMessage = '';
              // Wait for 2 seconds before navigating
              setTimeout(() => {
                this.router.navigate(['/mschedule']);
              }, 1500);
            }
            // ✅ Clear the input fields
            loginForm.resetForm();
          },
          (error) => {
             this.failedMessage = 'Login failed. Please check your credentials.';
            console.error('Error in login', error);
          }         
        );
    }

  }
}
