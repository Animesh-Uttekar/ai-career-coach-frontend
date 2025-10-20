
import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Search,
  Target,
  ExternalLink,
  AlertCircle,
  Sparkles,
  ChevronRight,
  MapPin,
  DollarSign,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { Card } from "../common/ui/card";
import { Button } from "../common/ui/button";
import { Badge } from "../common/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../common/ui/select";
import { useJobs } from "../../hooks/useJobs";
import { useAuth } from "../../hooks/useAuth";
import { IntelligentJobCard } from "./IntelligentJobCard";
import { JobDetailsModal } from "./JobDetailsModal";
import type { JobListing } from "../../services/jobsApi";

interface JobSearchWidgetProps {
  resumes?: Array<{ id: string; filename: string }>;
  className?: string;
}

export const JobSearchWidget: React.FC<JobSearchWidgetProps> = ({
  resumes = [],
  className = "",
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    jobs,
    loading,
    error,
    serviceInfo,
    quickSearch,
    getRecommendations,
    getIntelligentRecommendations,
    openJobApplication,
    clearJobs,
  } = useJobs();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("California");
  const [selectedResume, setSelectedResume] = useState("");
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAllJobs, setShowAllJobs] = useState(false);
  const [sortBy, setSortBy] = useState<"relevance" | "date">("relevance");

  const isServiceConfigured = serviceInfo?.configured ?? false;

  
  React.useEffect(() => {
    if (resumes.length > 0 && !selectedResume) {
      const resumeId = resumes[0].resume_id || resumes[0].id;
      console.log("JobSearchWidget - Setting default resume:", resumeId);
      setSelectedResume(resumeId);
    }
  }, [resumes, selectedResume]);

  
  React.useEffect(() => {
    console.log("JobSearchWidget - Service Info:", serviceInfo);
    console.log("JobSearchWidget - Is Configured:", isServiceConfigured);
    console.log("JobSearchWidget - User:", user);
    console.log("JobSearchWidget - Resumes:", resumes);
    console.log("JobSearchWidget - First resume:", resumes[0]);
    console.log(
      "JobSearchWidget - Resume ID:",
      resumes[0]?.resume_id || resumes[0]?.id
    );
    console.log("JobSearchWidget - Selected Resume:", selectedResume);
    console.log("JobSearchWidget - Loading:", loading);
  }, [
    serviceInfo,
    isServiceConfigured,
    user,
    resumes,
    selectedResume,
    loading,
  ]);

  const handleQuickSearch = async () => {
    if (!searchQuery.trim()) return;
    await quickSearch(searchQuery, searchLocation || undefined);
  };

  const handleGetRecommendations = async () => {
    console.log("JobSearchWidget - handleGetRecommendations called");
    console.log("JobSearchWidget - user:", user);
    console.log("JobSearchWidget - selectedResume:", selectedResume);
    console.log("JobSearchWidget - loading before:", loading);

    if (!user || !selectedResume) {
      console.log(
        "JobSearchWidget - Missing user or selectedResume, returning early"
      );
      console.log("JobSearchWidget - user exists:", !!user);
      console.log("JobSearchWidget - selectedResume exists:", !!selectedResume);
      return;
    }

    const params = {
      user_id: user.id,
      resume_id: selectedResume,
      include_resume_skills: true,
      include_conversation_insights: true,
    };

    console.log(
      "JobSearchWidget - Calling getIntelligentRecommendations with params:",
      params
    );

    try {
      await getIntelligentRecommendations(params);
      console.log(
        "JobSearchWidget - getIntelligentRecommendations completed successfully"
      );
    } catch (error) {
      console.error(
        "JobSearchWidget - Error in getIntelligentRecommendations:",
        error
      );
      console.log(
        "JobSearchWidget - Trying fallback to regular recommendations"
      );
      console.log("JobSearchWidget - Error message:", error.message);
      try {
        await getRecommendations(params);
        console.log(
          "JobSearchWidget - Regular recommendations completed successfully"
        );
      } catch (fallbackError) {
        console.error(
          "JobSearchWidget - Fallback recommendations also failed:",
          fallbackError
        );
        console.log(
          "JobSearchWidget - Trying simple fallback search for popular tech roles"
        );

        try {
          
          const selectedResumeData = resumes.find(
            (r) => (r.resume_id || r.id) === selectedResume
          );
          let searchQuery = "Software Developer"; 

          if (selectedResumeData && selectedResumeData.structured_data) {
            
            const experiences =
              selectedResumeData.structured_data.experience || [];
            if (experiences.length > 0 && experiences[0].job_title) {
              searchQuery = experiences[0].job_title;
              console.log(
                "JobSearchWidget - Using job title from resume:",
                searchQuery
              );
            } else if (
              selectedResumeData.structured_data.skills &&
              selectedResumeData.structured_data.skills.length > 0
            ) {
              
              const topSkills = selectedResumeData.structured_data.skills
                .slice(0, 2)
                .join(" ");
              searchQuery = `${topSkills} Developer`;
              console.log(
                "JobSearchWidget - Using skills from resume:",
                searchQuery
              );
            }
          }

          await quickSearch(searchQuery, searchLocation || undefined);
          console.log(
            "JobSearchWidget - Fallback search completed with query:",
            searchQuery
          );
        } catch (finalError) {
          console.error(
            "JobSearchWidget - Even fallback search failed:",
            finalError
          );
          console.log(
            "JobSearchWidget - All API calls failed. This might be a backend issue."
          );
          
          clearJobs();

          
          alert(
            "Unable to get recommendations right now. The job search service might be unavailable. Please try the manual search instead."
          );
        }
      }
    }
  };

  const handleJobApply = (job: JobListing) => {
    openJobApplication(job.apply_url);
  };

  const handleViewDetails = (job: JobListing) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
  };

  const handleViewAllJobs = () => {
    
    setShowAllJobs(true);
  };

  const handleShowLessJobs = () => {
    setShowAllJobs(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleQuickSearch();
    }
  };

  
  const sortJobs = useCallback(
    (jobList: JobListing[]) => {
      console.log("JobSearchWidget - Sorting jobs by:", sortBy);
      console.log("JobSearchWidget - Input jobs:", jobList.length);

      const sorted = [...jobList].sort((a, b) => {
        if (sortBy === "date") {
          
          const dateA = a.posted_date ? new Date(a.posted_date).getTime() : 0;
          const dateB = b.posted_date ? new Date(b.posted_date).getTime() : 0;

          
          if (dateA > 0 && dateB > 0) {
            return dateB - dateA; 
          }
          
          if (dateA > 0 && dateB === 0) return -1;
          if (dateA === 0 && dateB > 0) return 1;

          
          return a.title.localeCompare(b.title);
        } else {
          
          const matchScoreA = a.match_score || 0;
          const matchScoreB = b.match_score || 0;
          const interviewProbA = a.interview_probability || 0;
          const interviewProbB = b.interview_probability || 0;

          
          if (matchScoreA !== matchScoreB) {
            return matchScoreB - matchScoreA;
          }

          
          if (interviewProbA !== interviewProbB) {
            return interviewProbB - interviewProbA;
          }

          
          return a.title.localeCompare(b.title);
        }
      });

      console.log("JobSearchWidget - Sorted jobs:", sorted.length);
      console.log(
        "JobSearchWidget - First 3 job titles:",
        sorted.slice(0, 3).map((j) => j.title)
      );
      return sorted;
    },
    [sortBy]
  );

  
  const sortedJobs = React.useMemo(() => sortJobs(jobs), [jobs, sortJobs]);
  const displayJobs = React.useMemo(
    () => (showAllJobs ? sortedJobs : sortedJobs.slice(0, 3)),
    [sortedJobs, showAllJobs]
  );

  return (
    <Card
      className={`p-6 bg-white/80 backdrop-blur-xl border-0 shadow-xl shadow-gray-900/5 ${className}`}>
      {}
      <div className="flex items-center justify-between mb-2">
        {serviceInfo && (
          <Badge
            variant={isServiceConfigured ? "default" : "destructive"}
            className="text-xs">
            {serviceInfo.status}
          </Badge>
        )}
      </div>

      {}
      {!isServiceConfigured && (
        <div className="mb-6 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-orange-800">
                Service Unavailable
              </p>
            </div>
          </div>
        </div>
      )}

      {}
      <div className="space-y-4">
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex space-x-2">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search jobs (e.g., Software Developer)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={!isServiceConfigured}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <Button
                onClick={handleQuickSearch}
                disabled={
                  !isServiceConfigured || !searchQuery.trim() || loading
                }
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4">
                <Search className="w-4 h-4" />
              </Button>
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Location (e.g., New York, Remote)"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={!isServiceConfigured}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {}
          <div className="flex flex-wrap gap-2">
            {["Software Developer", "Designer", "Manager", "Analyst"].map(
              (term) => (
                <Button
                  key={term}
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery(term)}
                  disabled={!isServiceConfigured}
                  className="text-xs px-3 py-1 h-auto text-secondary-600">
                  {term}
                </Button>
              )
            )}
          </div>
        </div>

        {}
        {user && resumes.length > 0 && (
          <div className="pt-4 border-t border-gray-200">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Get personalized recommendations:
                </span>
              </div>

              <div className="flex space-x-2">
                <select
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  {resumes.map((resume) => (
                    <option
                      key={resume.resume_id || resume.id}
                      value={resume.resume_id || resume.id}>
                      {resume.filename}
                    </option>
                  ))}
                </select>

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log("JobSearchWidget - Button clicked!");
                    console.log(
                      "JobSearchWidget - Button disabled state:",
                      !selectedResume || loading
                    );
                    console.log(
                      "JobSearchWidget - selectedResume at click:",
                      selectedResume
                    );
                    console.log("JobSearchWidget - loading at click:", loading);
                    handleGetRecommendations();
                  }}
                  disabled={!selectedResume || loading}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http:
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 3l14 9-14 9V3z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {}
      {loading && (
        <div className="mt-6 text-center py-8">
          <div className="inline-flex items-center space-x-2 text-blue-600">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm">Searching jobs...</span>
          </div>
        </div>
      )}

      {}
      {error && (
        <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {}
      {displayJobs.length > 0 && !loading && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">
                Found {jobs.length} job{jobs.length !== 1 ? "s" : ""}
              </span>
              {displayJobs.length < jobs.length && (
                <span className="text-xs text-gray-500">
                  Showing {displayJobs.length} of {jobs.length}
                </span>
              )}
            </div>

            {}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-600">Sort by:</span>
              <Select
                value={sortBy}
                onValueChange={(value: "relevance" | "date") => {
                  console.log("JobSearchWidget - Sort changed to:", value);
                  setSortBy(value);
                }}>
                <SelectTrigger className="w-28 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-3 h-3" />
                      <span>Relevance</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="date">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-3 h-3" />
                      <span>Date</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            {displayJobs.map((job, index) => (
              <motion.div
                key={`${job.id}-${sortBy}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}>
                <IntelligentJobCard
                  job={job}
                  onApply={handleJobApply}
                  onViewDetails={handleViewDetails}
                  showMatchDetails={!!job.match_score}
                  className="mb-0"
                />
              </motion.div>
            ))}
          </div>

          {}
          <div className="flex space-x-2">
            {!showAllJobs && displayJobs.length < jobs.length && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleViewAllJobs}
                className="flex-1 text-xs">
                View All {jobs.length} Jobs
                <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            )}
            {showAllJobs && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleShowLessJobs}
                className="flex-1 text-xs">
                Show Less (Top 3)
                <ChevronRight className="w-3 h-3 ml-1 rotate-180" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearJobs}
              className="text-xs text-gray-600">
              Clear
            </Button>
          </div>
        </div>
      )}

      {}
      {jobs.length === 0 && !loading && !error && isServiceConfigured && (
        <div className="mt-6 text-center py-8">
          <div className="space-y-2">
            <Search className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-sm text-gray-600">
              Search for jobs or get personalized recommendations
            </p>
          </div>
        </div>
      )}

      {}
      <JobDetailsModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onApply={handleJobApply}
        showMatchDetails={!!selectedJob?.match_score}
      />
    </Card>
  );
};

export default JobSearchWidget;
