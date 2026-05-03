import { Badge } from '@/components/ui/badge';
import { Briefcase, GraduationCap, FolderOpen, Award } from 'lucide-react';

interface ParsedResume {
  full_name?: string;
  email?: string;
  phone?: string;
  university?: string;
  graduation_year?: number;
  gpa?: number | null;
  major?: string;
  skills?: string[];
  languages?: string[];
  experience?: { company: string; role: string; start: string; end: string; bullets: string[] }[];
  projects?: { name: string; description: string; tech: string[] }[];
  education?: { institution: string; degree: string; year: number }[];
  certifications?: string[];
}

export function ParsedResumeView({ data }: { data: ParsedResume }) {
  return (
    <div className="space-y-6">
      {data.full_name && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{data.full_name}</h3>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
            {data.email && <span>{data.email}</span>}
            {data.phone && <span>{data.phone}</span>}
            {data.university && (
              <span>
                {data.university}
                {data.graduation_year ? ` '${String(data.graduation_year).slice(-2)}` : ''}
              </span>
            )}
            {data.major && <span>{data.major}</span>}
            {data.gpa != null && <span>GPA: {data.gpa}</span>}
          </div>
        </div>
      )}

      {data.skills && data.skills.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold text-gray-700">Skills</h4>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((skill) => (
              <Badge key={skill} variant="blue">{skill}</Badge>
            ))}
          </div>
        </div>
      )}

      {data.languages && data.languages.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold text-gray-700">Languages</h4>
          <div className="flex flex-wrap gap-1.5">
            {data.languages.map((lang) => (
              <Badge key={lang} variant="gray">{lang}</Badge>
            ))}
          </div>
        </div>
      )}

      {data.experience && data.experience.length > 0 && (
        <div>
          <h4 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
            <Briefcase className="h-4 w-4" /> Experience
          </h4>
          <div className="relative space-y-4 pl-6 before:absolute before:left-[7px] before:top-1 before:h-[calc(100%-8px)] before:w-px before:bg-gray-200">
            {data.experience.map((exp, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-6 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-blue-500 bg-white" />
                <p className="text-sm font-medium text-gray-900">
                  {exp.role} <span className="font-normal text-gray-500">at {exp.company}</span>
                </p>
                <p className="text-xs text-gray-400">{exp.start} - {exp.end}</p>
                {exp.bullets.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5">
                    {exp.bullets.map((bullet, j) => (
                      <li key={j} className="text-sm text-gray-600">
                        <span className="mr-1.5 text-gray-300">-</span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {data.projects && data.projects.length > 0 && (
        <div>
          <h4 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
            <FolderOpen className="h-4 w-4" /> Projects
          </h4>
          <div className="space-y-3">
            {data.projects.map((proj, i) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-900">{proj.name}</p>
                <p className="mt-0.5 text-sm text-gray-600">{proj.description}</p>
                {proj.tech.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {proj.tech.map((t) => (
                      <span key={t} className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {data.education && data.education.length > 0 && (
        <div>
          <h4 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
            <GraduationCap className="h-4 w-4" /> Education
          </h4>
          <div className="space-y-2">
            {data.education.map((edu, i) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-900">{edu.institution}</p>
                <p className="text-sm text-gray-500">
                  {edu.degree}{edu.year ? `, ${edu.year}` : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.certifications && data.certifications.length > 0 && (
        <div>
          <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
            <Award className="h-4 w-4" /> Certifications
          </h4>
          <ul className="space-y-1">
            {data.certifications.map((cert, i) => (
              <li key={i} className="text-sm text-gray-600">{cert}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
