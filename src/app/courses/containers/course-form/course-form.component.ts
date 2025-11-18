import { MatIconModule } from '@angular/material/icon';
import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  UntypedFormArray,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute } from '@angular/router';
import { FormUtilsService } from '../../../shared/form/form-utils.service';

import { MatCardModule } from '@angular/material/card';
import { MatToolbar } from '@angular/material/toolbar';
import { Course } from '../../model/course';
import { Lesson } from '../../model/lesson';
import { CoursesService } from '../../services/courses.service';

@Component({
  selector: 'app-course-form',
  imports: [
    MatCardModule,
    MatCardModule,
    MatToolbar,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatOptionModule,
    MatIconModule
  ],
  templateUrl: './course-form.component.html',
  styleUrl: './course-form.component.scss',
})
export class CourseFormComponent implements OnInit {
  form!: FormGroup;

  constructor(
    private readonly formBuilder: NonNullableFormBuilder,
    private readonly coursesService: CoursesService,
    private readonly _snackBar: MatSnackBar,
    private readonly location: Location,
    private readonly route: ActivatedRoute,
    public formUtils: FormUtilsService
  ) {}

  ngOnInit(): void {
    const course: Course = this.route.snapshot.data['course'];
    this.form = this.formBuilder.group({
      _id: [course._id],
      name: [
        course.name,
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(100),
        ],
      ],
      category: [course.category, [Validators.required]],
      lessons: this.formBuilder.array(
        this.retrieveLessons(course),
        Validators.required
      ),
    });
  }

  private retrieveLessons(course: Course) {
    const lessons = [];
    if (course?.lessons) {
      for (const lesson of course.lessons) {
        lessons.push(this.createLesson(lesson));
      }
    } else {
      lessons.push(this.createLesson());
    }
    return lessons;
  }

  private createLesson(lesson?: Lesson) {
    const defaultLesson: Lesson = { id: '', name: '', youtubeUrl: '' };
    const lessonData = lesson || defaultLesson;
    return this.formBuilder.group({
      id: [lessonData.id],
      name: [
        lessonData.name,
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(100),
        ],
      ],
      youtubeUrl: [
        lessonData.youtubeUrl,
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(11),
        ],
      ],
    });
  }

  getLessonsFormArray() {
    return (<UntypedFormArray>this.form.get('lessons')).controls;
  }

  addNewLesson() {
    const lessons = this.form.get('lessons') as UntypedFormArray;
    lessons.push(this.createLesson());
  }

  removeLesson(index: number) {
    const lessons = this.form.get('lessons') as UntypedFormArray;
    lessons.removeAt(index);
  }

  onSubmit() {
    if (this.form.valid) {
      this.coursesService.save(this.form.value).subscribe({
        next: () => {
          this.onSuccess();
          this.form.reset();
        },
        error: (error) => {
          this.onError();
        },
      });
    } else {
      this.formUtils.validatAllFormFiels(this.form);
    }
  }

  onCancel() {
    this.form.reset();
    this.location.back();
  }

  private onSuccess() {
    this._snackBar.open('Course saved successfully!', 'Close', {
      duration: 3000,
    });
    this.onCancel();
  }

  private onError() {
    this._snackBar.open('Error saving course', 'Close', {
      duration: 3000,
    });
  }
}
