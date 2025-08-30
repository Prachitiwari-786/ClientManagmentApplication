import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'

@Component({
  selector: 'app-clientregistration',
  standalone: false,
  templateUrl: './clientregistration.html',
  styleUrl: './clientregistration.css'
})
export class Clientregistration {
  name: string = '';
  email: string = '';
  address: string = '';
  password: string = '';
  message: string = '';
  repeatPassword: string = '';
  successMessage: string = '';
  failedMessage: string = '';
  emailExists: boolean = false;
  onEmailChange(email: string) {
    if (!email) {
      this.emailExists = false;
      return;
    }
    this.http.post('http://localhost:3000/checkEmail', { email })
      .subscribe((response: any) => {
        this.emailExists = response.emailExists;
      }, error => {
        this.emailExists = false;
      });
  }

  constructor(private http: HttpClient) {

  }
 
  addClient(clientForm: any) {

       // Prevent submission if form is invalid
 
     if (this.emailExists) {
      this.message = 'Email already exists. Please use another email.';
      return;
    }
     if (clientForm.invalid) {
    this.failedMessage = 'Please input valid information before submitting.';
        return;
	  }

     const clientData={
      name: this.name,
      email: this.email,
      address: this.address,
      password: this.password
    };

   // Check if passwords match
   if (clientForm.valid) {
      if (this.password !== this.repeatPassword) {
        console.log("Passwords - ", this.password, this.repeatPassword);
        alert("Passwords do not match!");
        return;
      }
      this.http.post('http://localhost:3000/addClient', clientData)
    .subscribe(
      (response: any) => {
        this.password = response.password;
        this.successMessage = response.message;
        clientForm.resetForm();
      },
      (error) => {
        console.error('Error adding the client', error);
        this.failedMessage = 'Failed to add client. Please try again.';
      }
    );

    }
  }
}
