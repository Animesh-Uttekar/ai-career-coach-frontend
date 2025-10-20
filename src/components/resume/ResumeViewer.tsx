
import React, { useState } from "react";
import { Card } from "../common/ui/card";
import { Badge } from "../common/ui/badge";
import { Button } from "../common/ui/button";
import {
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Wrench,
  Award,
  Info,
  BarChart3,
  Edit,
  Save,
  X,
} from "lucide-react";
import { type StructuredResumeData } from "../../services/resumeApi";

interface ResumeViewerProps {
  resumeData: StructuredResumeData;
  showMetadata?: boolean;
  className?: string;
  onSave?: (updatedData: StructuredResumeData) => void;
}

export const ResumeViewer: React.FC<ResumeViewerProps> = ({
  resumeData,
  showMetadata = false,
  className = "",
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] =
    useState<StructuredResumeData>(resumeData);

  
  React.useEffect(() => {
    setEditedData(resumeData);
  }, [resumeData]);

  const handleSave = () => {
    onSave?.(editedData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedData(resumeData);
    setIsEditing(false);
  };

  const updateField = (field: keyof StructuredResumeData, value: any) => {
    setEditedData((prev) => ({ ...prev, [field]: value }));
  };

  const formatLocation = (location?: {
    city?: string;
    state?: string;
    country?: string;
  }) => {
    if (!location) return null;
    const parts = [location.city, location.state, location.country].filter(
      Boolean
    );
    return parts.length > 0 ? parts.join(", ") : null;
  };

  
  console.log("ResumeViewer - resumeData:", resumeData);
  console.log("ResumeViewer - skills:", resumeData.skills);
  console.log("ResumeViewer - skills length:", resumeData.skills?.length);

  return (
    <div className={`space-y-4 sm:space-y-6 pb-6 sm:pb-8 ${className}`}>
      {}
      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 space-y-2 sm:space-y-0">
          {isEditing ? (
            <input
              type="text"
              value={editedData.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="text-xl sm:text-2xl font-bold text-gray-900 break-words bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
            />
          ) : (
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
              {editedData.name}
            </h2>
          )}
          <div className="flex gap-2">
            <Badge className="bg-green-100 text-green-800 self-start">
              Parsed
            </Badge>
            {onSave && (
              <>
                {isEditing ? (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={handleSave}
                      className="bg-green-600 hover:bg-green-700 text-white px-2 py-1">
                      <Save className="w-3 h-3 mr-1" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleCancel}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-2 py-1">
                      <X className="w-3 h-3 mr-1" />
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
          {(editedData.email_id || isEditing) && (
            <div className="flex items-center space-x-2 min-w-0">
              <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
              {isEditing ? (
                <input
                  type="email"
                  value={editedData.email_id || ""}
                  onChange={(e) => updateField("email_id", e.target.value)}
                  className="flex-1 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                  placeholder="Email address"
                />
              ) : (
                <span className="break-all">{editedData.email_id}</span>
              )}
            </div>
          )}
          {(editedData.mobile_number || isEditing) && (
            <div className="flex items-center space-x-2 min-w-0">
              <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
              {isEditing ? (
                <input
                  type="tel"
                  value={editedData.mobile_number || ""}
                  onChange={(e) => updateField("mobile_number", e.target.value)}
                  className="flex-1 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                  placeholder="Phone number"
                />
              ) : (
                <span className="break-words">{editedData.mobile_number}</span>
              )}
            </div>
          )}
          {(editedData.address || isEditing) && (
            <div className="flex items-center space-x-2 min-w-0 col-span-1 sm:col-span-2">
              <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.address || ""}
                  onChange={(e) => updateField("address", e.target.value)}
                  className="flex-1 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                  placeholder="Address"
                />
              ) : (
                <span className="break-words">{editedData.address}</span>
              )}
            </div>
          )}
        </div>

        {(editedData.professional_summary || isEditing) && (
          <div className="mt-4">
            <h3 className="font-semibold text-gray-900 mb-2">
              Professional Summary
            </h3>
            {isEditing ? (
              <textarea
                value={editedData.professional_summary || ""}
                onChange={(e) =>
                  updateField("professional_summary", e.target.value)
                }
                className="w-full bg-transparent border border-gray-300 focus:border-blue-500 outline-none rounded p-2 resize-none"
                rows={3}
                placeholder="Professional summary"
              />
            ) : (
              <p className="text-gray-700 leading-relaxed">
                {editedData.professional_summary}
              </p>
            )}
          </div>
        )}
      </Card>

      {}
      {resumeData.experience && resumeData.experience.length > 0 && (
        <Card className="p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Briefcase className="w-5 h-5 mr-2 text-blue-600 flex-shrink-0" />
            <span className="break-words">Experience</span>
          </h3>
          <div className="space-y-4 sm:space-y-6">
            {editedData.experience?.map((exp, index) => (
              <div
                key={index}
                className="border-l-2 border-blue-200 pl-3 sm:pl-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-2 space-y-1 sm:space-y-0">
                  {isEditing ? (
                    <input
                      type="text"
                      value={exp.job_title}
                      onChange={(e) => {
                        const newExperience = [...editedData.experience];
                        newExperience[index] = {
                          ...exp,
                          job_title: e.target.value,
                        };
                        updateField("experience", newExperience);
                      }}
                      className="font-semibold text-gray-900 break-words bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none flex-1"
                      placeholder="Job Title"
                    />
                  ) : (
                    <h4 className="font-semibold text-gray-900 break-words pr-2">
                      {exp.job_title}
                    </h4>
                  )}
                  <div className="text-xs sm:text-sm text-gray-600 flex-shrink-0 flex gap-1">
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={exp.start_date || ""}
                          onChange={(e) => {
                            const newExperience = [...editedData.experience];
                            newExperience[index] = {
                              ...exp,
                              start_date: e.target.value,
                            };
                            updateField("experience", newExperience);
                          }}
                          className="text-blue-600 font-medium bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none w-20"
                          placeholder="Start"
                        />
                        <span>-</span>
                        <input
                          type="text"
                          value={exp.end_date || ""}
                          onChange={(e) => {
                            const newExperience = [...editedData.experience];
                            newExperience[index] = {
                              ...exp,
                              end_date: e.target.value,
                            };
                            updateField("experience", newExperience);
                          }}
                          className="text-blue-600 font-medium bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none w-20"
                          placeholder="End"
                        />
                      </>
                    ) : (
                      (exp.start_date || exp.end_date) && (
                        <span className="text-blue-600 font-medium">
                          {exp.start_date || "Start"} -{" "}
                          {exp.end_date || "Present"}
                        </span>
                      )
                    )}
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-gray-700 mb-2">
                  {isEditing ? (
                    <input
                      type="text"
                      value={exp.company_name}
                      onChange={(e) => {
                        const newExperience = [...editedData.experience];
                        newExperience[index] = {
                          ...exp,
                          company_name: e.target.value,
                        };
                        updateField("experience", newExperience);
                      }}
                      className="font-bold break-words bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none"
                      placeholder="Company Name"
                    />
                  ) : (
                    <strong className="break-words">{exp.company_name}</strong>
                  )}
                  {formatLocation(exp.location) && (
                    <span className="block sm:inline sm:ml-2 text-gray-600">
                      <span className="hidden sm:inline">• </span>
                      {formatLocation(exp.location)}
                    </span>
                  )}
                </div>

                {((exp.experience_points && exp.experience_points.length > 0) ||
                  isEditing) && (
                  <div className="mt-2 space-y-1 sm:space-y-2">
                    {isEditing ? (
                      <div className="space-y-2">
                        {exp.experience_points?.map((point, pointIndex) => (
                          <div key={pointIndex} className="flex items-start">
                            <span className="text-blue-500 mr-2 mt-1 flex-shrink-0">
                              •
                            </span>
                            <textarea
                              value={point.data}
                              onChange={(e) => {
                                const newExperience = [
                                  ...editedData.experience,
                                ];
                                const newPoints = [
                                  ...(exp.experience_points || []),
                                ];
                                newPoints[pointIndex] = {
                                  data: e.target.value,
                                };
                                newExperience[index] = {
                                  ...exp,
                                  experience_points: newPoints,
                                };
                                updateField("experience", newExperience);
                              }}
                              className="flex-1 bg-transparent border border-gray-300 focus:border-blue-500 outline-none rounded p-1 resize-none text-xs sm:text-sm"
                              rows={2}
                              placeholder="Experience point"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="space-y-1 sm:space-y-2">
                        {exp.experience_points?.map((point, pointIndex) => (
                          <li
                            key={pointIndex}
                            className="text-xs sm:text-sm text-gray-700 flex items-start">
                            <span className="text-blue-500 mr-2 mt-1 flex-shrink-0">
                              •
                            </span>
                            <span className="break-words leading-relaxed">
                              {point.data}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {}
      {resumeData.education && resumeData.education.length > 0 && (
        <Card className="p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center">
            <GraduationCap className="w-5 h-5 mr-2 text-green-600 flex-shrink-0" />
            <span className="break-words">Education</span>
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {editedData.education?.map((edu, index) => (
              <div
                key={index}
                className="border-l-2 border-green-200 pl-3 sm:pl-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-1 space-y-1 sm:space-y-0">
                  {isEditing ? (
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={edu.degree_level}
                          onChange={(e) => {
                            const newEducation = [...editedData.education];
                            newEducation[index] = {
                              ...edu,
                              degree_level: e.target.value,
                            };
                            updateField("education", newEducation);
                          }}
                          className="font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none flex-1"
                          placeholder="Degree Level"
                        />
                        <span className="text-gray-500">in</span>
                        <input
                          type="text"
                          value={edu.program}
                          onChange={(e) => {
                            const newEducation = [...editedData.education];
                            newEducation[index] = {
                              ...edu,
                              program: e.target.value,
                            };
                            updateField("education", newEducation);
                          }}
                          className="font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none flex-1"
                          placeholder="Program"
                        />
                      </div>
                    </div>
                  ) : (
                    <h4 className="font-semibold text-gray-900 break-words pr-2">
                      {edu.degree_level} in {edu.program}
                    </h4>
                  )}
                  <div className="text-xs sm:text-sm text-gray-600 flex-shrink-0 flex gap-1">
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={edu.start_date}
                          onChange={(e) => {
                            const newEducation = [...editedData.education];
                            newEducation[index] = {
                              ...edu,
                              start_date: e.target.value,
                            };
                            updateField("education", newEducation);
                          }}
                          className="bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none w-20"
                          placeholder="Start"
                        />
                        <span>-</span>
                        <input
                          type="text"
                          value={edu.end_date}
                          onChange={(e) => {
                            const newEducation = [...editedData.education];
                            newEducation[index] = {
                              ...edu,
                              end_date: e.target.value,
                            };
                            updateField("education", newEducation);
                          }}
                          className="bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none w-20"
                          placeholder="End"
                        />
                      </>
                    ) : (
                      <span>
                        {edu.start_date} - {edu.end_date}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-gray-700">
                  {isEditing ? (
                    <input
                      type="text"
                      value={edu.university_name}
                      onChange={(e) => {
                        const newEducation = [...editedData.education];
                        newEducation[index] = {
                          ...edu,
                          university_name: e.target.value,
                        };
                        updateField("education", newEducation);
                      }}
                      className="break-words bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none w-full"
                      placeholder="University Name"
                    />
                  ) : (
                    <>
                      <span className="break-words">{edu.university_name}</span>
                      {formatLocation(edu.location) && (
                        <span className="block sm:inline sm:ml-2 text-gray-600">
                          <span className="hidden sm:inline">• </span>
                          {formatLocation(edu.location)}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {}
      {resumeData.skills &&
        Array.isArray(resumeData.skills) &&
        resumeData.skills.length > 0 && (
          <Card className="p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Wrench className="w-5 h-5 mr-2 text-purple-600 flex-shrink-0" />
              <span className="break-words">
                Skills (
                {isEditing
                  ? editedData.skills?.length || 0
                  : resumeData.skills?.length || 0}
                )
              </span>
            </h3>
            {isEditing ? (
              <div className="space-y-3">
                <textarea
                  value={editedData.skills?.join(", ") || ""}
                  onChange={(e) => {
                    const skillsArray = e.target.value
                      .split(",")
                      .map((skill) => skill.trim())
                      .filter((skill) => skill.length > 0);
                    updateField("skills", skillsArray);
                  }}
                  className="w-full bg-transparent border border-gray-300 focus:border-blue-500 outline-none rounded p-3 resize-none"
                  rows={4}
                  placeholder="Enter skills separated by commas (e.g., JavaScript, React, Node.js, Python)"
                />
                <p className="text-xs text-gray-500">
                  Separate skills with commas
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {(isEditing ? editedData.skills : resumeData.skills)?.map(
                  (skill, index) => (
                    <Badge
                      key={index}
                      className="bg-blue-100 text-blue-800 px-2 py-1 sm:px-3 sm:py-1 text-xs sm:text-sm hover:bg-blue-200 transition-colors break-words">
                      {skill}
                    </Badge>
                  )
                )}
              </div>
            )}
          </Card>
        )}

      {}

      {}
      {resumeData.awards && resumeData.awards.length > 0 && (
        <Card className="p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Award className="w-5 h-5 mr-2 text-yellow-600 flex-shrink-0" />
            <span className="break-words">Awards & Achievements</span>
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {resumeData.awards.map((award, index) => (
              <div
                key={index}
                className="border-l-2 border-yellow-200 pl-3 sm:pl-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-1 space-y-1 sm:space-y-0">
                  <h4 className="font-semibold text-gray-900 break-words pr-2">
                    {award.name}
                  </h4>
                  <div className="text-xs sm:text-sm text-gray-600 flex-shrink-0">
                    {award.date}
                  </div>
                </div>

                {formatLocation(award.location) && (
                  <div className="text-xs sm:text-sm text-gray-700 mb-2 flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-gray-500 flex-shrink-0" />
                    <span className="break-words">
                      {formatLocation(award.location)}
                    </span>
                  </div>
                )}

                {award.award_points && award.award_points.length > 0 && (
                  <ul className="mt-2 space-y-1 sm:space-y-2">
                    {award.award_points.map((point, pointIndex) => (
                      <li
                        key={pointIndex}
                        className="text-xs sm:text-sm text-gray-700 flex items-start">
                        <span className="text-yellow-500 mr-2 mt-1 flex-shrink-0">
                          •
                        </span>
                        <span className="break-words leading-relaxed">
                          {point.data}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {}

      {}
      {!resumeData.experience?.length &&
        !resumeData.education?.length &&
        !resumeData.skills?.length && (
          <Card className="p-6 sm:p-8 text-center">
            <div className="text-gray-400 mb-4">
              <Info className="w-12 h-12 sm:w-16 sm:h-16 mx-auto" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
              No structured data available
            </h3>
            <p className="text-sm sm:text-base text-gray-600 break-words">
              The resume may need to be reprocessed or the parsing may have
              failed.
            </p>
          </Card>
        )}
    </div>
  );
};

export default ResumeViewer;
