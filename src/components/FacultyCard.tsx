import React from 'react';
import { Faculty } from '../types';
import { BookOpen, GraduationCap, Award, ArrowRight } from 'lucide-react';

interface FacultyCardProps {
  faculty: Faculty;
  onSelectFaculty: (facultyId: string) => void;
}

export const FacultyCard: React.FC<FacultyCardProps> = ({ faculty, onSelectFaculty }) => {
  return (
    <div
      onClick={() => onSelectFaculty(faculty.facultyId)}
      className="group bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5 transition-all p-4.5 flex flex-col justify-between cursor-pointer"
    >
      <div>
        <div className="flex items-center space-x-3.5 mb-3.5">
          <div className="relative">
            <img
              src={faculty.imageUrl}
              alt={faculty.facultyName}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-indigo-100 group-hover:border-indigo-400 transition-colors shadow-sm"
              loading="lazy"
            />
            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-full ring-2 ring-white">
              <Award className="w-3 h-3" />
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-slate-900 text-base leading-snug group-hover:text-indigo-600 transition-colors truncate">
              {faculty.facultyName}
            </h4>
            <p className="text-xs text-indigo-700 font-semibold truncate">
              {faculty.designation || 'FCA / Senior Faculty'}
            </p>
            <p className="text-[11px] text-slate-500">
              {faculty.experience || '10+ Years Exp.'} • {faculty.providerName}
            </p>
          </div>
        </div>

        {/* Subjects list */}
        <div className="space-y-1.5 mb-3">
          <div className="flex flex-wrap gap-1">
            {faculty.subjects.map((sub) => (
              <span
                key={`${faculty.facultyId}-sub-${sub}`}
                className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded-md border border-slate-200/60"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {faculty.description}
        </p>
      </div>

      <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-600 flex items-center">
          <BookOpen className="w-3.5 h-3.5 mr-1 text-indigo-600" />
          {faculty.popularCoursesCount || 4} Available Batches
        </span>

        <span className="text-xs font-bold text-indigo-600 flex items-center group-hover:translate-x-0.5 transition-transform">
          View Courses <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </span>
      </div>
    </div>
  );
};
