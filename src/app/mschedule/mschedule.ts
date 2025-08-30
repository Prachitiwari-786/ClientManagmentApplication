import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-mschedule',
  standalone: false,
  templateUrl: './mschedule.html',
  styleUrl: './mschedule.css'
})
export class Mschedule {
  email: string = '';
  successMessage: string = '';
  failedMessage: string = '';
  message: string = '';

  meeting = {
    topic: '',
    attendees: 0,
    startDateTime: '',
    endTime: ''
  };

  constructor(private http: HttpClient) { }

  onSubmit(meetingForm: any) {
    const now = new Date();
    const start = new Date(this.meeting.startDateTime);
    const end = new Date(this.meeting.endTime);
    if(this.meeting.topic.trim().length === 0) {
      this.failedMessage = 'Meeting topic is required.';
      return;
    }
    if (start <= now || end <= now) {
      this.failedMessage = 'Meeting must be scheduled for a future time.';
      return;
    }
    if (end <= start) {
      this.failedMessage = 'End time must be after start time.';
      return;
    }
    if (this.meeting.attendees < 1) {
      this.failedMessage = 'Number of attendees must be at least 1.';
      return;
    }

    // Add logic to handle form submission
    const email = sessionStorage.getItem('userEmail');
    console.log("email in mschedule :- " + email);

     const meeting = {
      email: email,
      topic_name: this.meeting.topic,
      number_of_attendees: this.meeting.attendees,
      start_time: this.meeting.startDateTime,
      end_time: this.meeting.endTime
    };

    console.log('Meeting Scheduled:', meeting);
    this.http.post('http://localhost:3000/addMeeting', meeting)
      .subscribe(
        (response: any) => {
          console.log(response);
          this.successMessage = response.message;
          console.log(this.successMessage);
          this.failedMessage = '';
          meetingForm.resetForm();
        },
        (error) => { console.error('error adding the meeting', error); }
      )
  }

}
