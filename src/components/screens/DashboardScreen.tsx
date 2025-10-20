import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  FileText,
  TrendingUp,
  Award,
  MessageSquare,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  Briefcase,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useResumes } from "@/hooks/useResumes";
import { Card } from "@/components/common/ui/card";
import { Button } from "@/components/common/ui/button";
import { Avatar, AvatarFallback } from "@/components/common/ui/avatar";
import { Badge } from "@/components/common/ui/badge";
import ResumeStats from "@/components/resume/ResumeStats";
import { JobSearchWidget } from "@/components/jobs/JobSearchWidget";

export const Dashboard: React.FC = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();

  
  const { resumes, loading: resumesLoading } = useResumes({
    userId: user?.id || "",
    autoRefresh: true,
    refreshInterval: 60000, 
  });

  const handleActionClick = (
    href: string,
    isJobSearch?: boolean,
    isProgress?: boolean
  ) => {
    if (isJobSearch) {
      
      const jobSection = document.getElementById("job-opportunities");
      if (jobSection) {
        jobSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (isProgress) {
      
      const progressSection = document.getElementById("your-progress");
      if (progressSection) {
        progressSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else {
      navigate(href);
    }
  };

  
  const completedResumes = resumes.filter(
    (r) => r.processing_status === "completed"
  );
  const processingResumes = resumes.filter(
    (r) => r.processing_status === "processing"
  );
  const failedResumes = resumes.filter((r) => r.processing_status === "failed");
  const hasResumes = resumes.length > 0;

  const quickActions = [
    {
      icon: Brain,
      title: "Take Career Assessment",
      description: "Discover your personality type and career matches",
      href: "/assessment",
      color: "bg-primary-500",
      completed: false,
    },
    {
      icon: FileText,
      title: hasResumes ? "Manage Resumes" : "Upload Resume",
      description: hasResumes
        ? `${completedResumes.length} processed, ${processingResumes.length} processing`
        : "Upload your resume for AI-powered analysis",
      href: "/resume",
      color: "bg-green-500",
      completed: completedResumes.length > 0,
      badge: hasResumes ? `${resumes.length}` : undefined,
    },
    {
      icon: Briefcase,
      title: "Find Jobs",
      description:
        "Search for opportunities and get personalized recommendations",
      href: "#jobs",
      color: "bg-blue-500",
      completed: false,
      isJobSearch: true,
    },
    {
      icon: TrendingUp,
      title: "View Progress",
      description: "Track your career development journey",
      href: "#progress",
      color: "bg-purple-500",
      completed: false,
      isProgress: true,
    },
  ];

  
  const getRecentActivity = () => {
    const activities: any[] = [];

    
    resumes.slice(0, 3).forEach((resume) => {
      const timeAgo = new Date(resume.created_at).toLocaleDateString();

      if (resume.processing_status === "completed") {
        activities.push({
          type: "resume",
          title: "Resume Analyzed",
          description: `${resume.filename} was successfully processed`,
          time: timeAgo,
          icon: CheckCircle,
          status: "completed",
        });
      } else if (resume.processing_status === "processing") {
        activities.push({
          type: "resume",
          title: "Resume Processing",
          description: `${resume.filename} is being analyzed`,
          time: timeAgo,
          icon: Clock,
          status: "processing",
        });
      } else if (resume.processing_status === "failed") {
        activities.push({
          type: "resume",
          title: "Resume Processing Failed",
          description: `${resume.filename} failed to process`,
          time: timeAgo,
          icon: AlertCircle,
          status: "failed",
        });
      } else {
        activities.push({
          type: "resume",
          title: "Resume Uploaded",
          description: `${resume.filename} uploaded successfully`,
          time: timeAgo,
          icon: Upload,
          status: "pending",
        });
      }
    });

    
    if (activities.length === 0) {
      activities.push({
        type: "welcome",
        title: "Welcome to Casey AI",
        description: "Start by uploading your resume or taking an assessment",
        time: "Now",
        icon: Brain,
        status: "info",
      });
    }

    return activities.slice(0, 4); 
  };

  const recentActivity = getRecentActivity();

  return (
    <div className="h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex flex-col overflow-hidden">
      {}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-indigo-400/8 to-cyan-400/8 rounded-full blur-3xl"></div>
      </div>

      {}
      <div className="h-16 flex-shrink-0"></div>

      {}
      <div className="flex-1 overflow-y-auto smooth-scroll">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pb-8">
          {}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12">
            <div className="relative overflow-hidden bg-white/70 backdrop-blur-xl rounded-3xl border border-white/30 shadow-2xl shadow-blue-500/10 p-8 sm:p-10">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 rounded-3xl"></div>

              <div className="relative flex flex-col sm:flex-row items-start sm:items-center space-y-6 sm:space-y-0 sm:space-x-6">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
                  className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-600 rounded-2xl blur opacity-20"></div>
                  <Avatar className="relative h-20 w-20 ring-4 ring-white/50 shadow-xl">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl font-bold">
                      {user?.user_metadata?.full_name
                        ?.charAt(0)
                        ?.toUpperCase() ||
                        userProfile?.full_name?.charAt(0)?.toUpperCase() ||
                        user?.email?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </motion.div>

                <div className="flex-1">
                  <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent mb-2">
                    Welcome
                    {user?.user_metadata?.full_name
                      ? `, ${user.user_metadata.full_name.split(" ")[0]}`
                      : userProfile?.full_name
                      ? `, ${userProfile.full_name.split(" ")[0]}`
                      : user?.email
                      ? `, ${user.email.split("@")[0]}`
                      : ""}
                    !
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7, duration: 0.6 }}
                    className="text-lg text-gray-600 mb-3">
                    Ready to continue your career discovery journey?
                  </motion.p>

                  {!userProfile && !user?.user_metadata?.full_name && user && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.9, duration: 0.4 }}
                      className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-amber-400/20 to-orange-400/20 border border-amber-300/30 rounded-full">
                      <span className="text-sm font-medium text-amber-700">
                        Complete your profile to unlock all features
                      </span>
                    </motion.div>
                  )}
                </div>

                {}
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.4,
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-2 space-y-8">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="flex items-center space-x-3 mb-8">
                  <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg shadow-blue-500/25">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    Quick Actions
                  </h2>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {quickActions.map((action, index) => (
                    <motion.div
                      key={action.title}
                      initial={{ opacity: 0, y: 30, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: 0.8 + index * 0.15,
                        duration: 0.6,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{
                        y: -8,
                        transition: { duration: 0.3, ease: "easeOut" },
                      }}
                      className="group">
                      <Card
                        className="relative overflow-hidden bg-white/80 backdrop-blur-xl border-0 shadow-xl shadow-gray-900/5 hover:shadow-2xl hover:shadow-blue-500/10 cursor-pointer transition-all duration-500 ease-out"
                        onClick={() =>
                          handleActionClick(
                            action.href,
                            action.isJobSearch,
                            action.isProgress
                          )
                        }>
                        {}
                        <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-gray-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                        {}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                            <span className="text-white text-sm">→</span>
                          </div>
                        </div>

                        <div className="relative p-6 sm:p-8">
                          <div className="flex items-start space-x-4 mb-6">
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              transition={{ duration: 0.3 }}
                              className="relative">
                              <div
                                className={`p-4 rounded-2xl ${action.color} shadow-lg shadow-current/25 group-hover:shadow-xl group-hover:shadow-current/40 transition-all duration-300`}>
                                <action.icon className="w-6 h-6 text-white" />
                              </div>
                            </motion.div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-3">
                                <h3 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-blue-900 transition-colors duration-300">
                                  {action.title}
                                </h3>
                                <div className="flex items-center space-x-2 ml-2">
                                  {action.completed && (
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                      <Award className="w-3 h-3 mr-1" />
                                      Done
                                    </Badge>
                                  )}
                                  {action.badge && (
                                    <Badge className="bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 border-blue-200">
                                      {action.badge}
                                    </Badge>
                                  )}
                                </div>
                              </div>

                              <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-2">
                                {action.description}
                              </p>

                              <Button
                                size="lg"
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 border-0 transition-all duration-300 group-hover:scale-[1.02]">
                                <span className="flex items-center justify-center space-x-2">
                                  <span>
                                    {action.completed
                                      ? "Review"
                                      : "Get Started"}
                                  </span>
                                  <motion.div
                                    initial={{ x: 0 }}
                                    whileHover={{ x: 4 }}
                                    transition={{ duration: 0.2 }}>
                                    <span>→</span>
                                  </motion.div>
                                </span>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {}
              {hasResumes && (
                <div>
                  <ResumeStats
                    resumes={resumes}
                    loading={resumesLoading}
                    onManageClick={() => navigate("/resume")}
                  />
                </div>
              )}

              {}
              <div id="job-opportunities">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.8, duration: 0.6 }}
                  className="flex items-center space-x-3 mb-6">
                  <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg shadow-blue-500/25">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    Job Opportunities
                  </h2>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2.0, duration: 0.6 }}>
                  <JobSearchWidget
                    resumes={resumes.map((r) => ({
                      id: r.resume_id,
                      filename: r.filename,
                    }))}
                  />
                </motion.div>
              </div>
            </motion.div>

            {}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 1.2,
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4, duration: 0.6 }}
                className="flex items-center space-x-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg shadow-purple-500/25">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Recent Activity
                </h2>
              </motion.div>

              <Card className="bg-white/80 backdrop-blur-xl border-0 shadow-xl shadow-gray-900/5 overflow-hidden">
                <div className="p-6">
                  <div className="space-y-1">
                    {recentActivity.map((activity, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{
                          delay: 1.6 + index * 0.1,
                          duration: 0.5,
                          ease: "easeOut",
                        }}
                        whileHover={{
                          x: 4,
                          transition: { duration: 0.2 },
                        }}
                        className="group relative">
                        <div className="flex items-start space-x-4 p-4 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all duration-300 cursor-pointer">
                          <motion.div
                            whileHover={{ scale: 1.15 }}
                            transition={{ duration: 0.2 }}
                            className="relative flex-shrink-0">
                            <div
                              className={`p-3 rounded-xl shadow-lg ${
                                activity.status === "completed"
                                  ? "bg-gradient-to-br from-emerald-400 to-green-500 shadow-emerald-500/25"
                                  : activity.status === "processing"
                                  ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/25"
                                  : activity.status === "failed"
                                  ? "bg-gradient-to-br from-red-400 to-pink-500 shadow-red-500/25"
                                  : "bg-gradient-to-br from-blue-400 to-purple-500 shadow-blue-500/25"
                              } group-hover:shadow-xl transition-all duration-300`}>
                              <activity.icon className="w-4 h-4 text-white" />
                            </div>

                            {}
                            {activity.status === "processing" && (
                              <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full animate-pulse"></div>
                            )}
                          </motion.div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-1">
                              <h4 className="font-semibold text-gray-900 text-sm group-hover:text-blue-900 transition-colors duration-300">
                                {activity.title}
                              </h4>
                              <span className="text-xs text-gray-400 font-medium ml-2">
                                {activity.time}
                              </span>
                            </div>

                            <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 group-hover:text-gray-700 transition-colors duration-300">
                              {activity.description}
                            </p>
                          </div>

                          {}
                          <div className="opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                              <span className="text-white text-xs">→</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.0, duration: 0.5 }}
                    className="mt-8 pt-6 border-t border-gray-100">
                    <Button
                      variant="outline"
                      className="w-full bg-gradient-to-r from-gray-50 to-blue-50 hover:from-blue-50 hover:to-purple-50 border-gray-200 hover:border-blue-300 text-gray-700 hover:text-blue-700 transition-all duration-300 font-medium">
                      <span className="flex items-center space-x-2">
                        <span>View All Activity</span>
                        <motion.span
                          animate={{ x: [0, 4, 0] }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}>
                          →
                        </motion.span>
                      </span>
                    </Button>
                  </motion.div>
                </div>
              </Card>
            </motion.div>
          </div>

          {}
          <motion.div
            id="your-progress"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.4, duration: 0.6 }}
              className="flex items-center space-x-3 mb-8">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/25">
                <Award className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Your Progress
              </h2>
            </motion.div>

            <Card className="bg-white/80 backdrop-blur-xl border-0 shadow-xl shadow-gray-900/5 overflow-hidden">
              <div className="p-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                  {[
                    {
                      value: "0%",
                      label: "Career Assessment",
                      icon: <Brain className="w-6 h-6" />,
                      color: "from-blue-500 to-indigo-600",
                      bgColor: "from-blue-50 to-indigo-50",
                      delay: 2.6,
                    },
                    {
                      value: completedResumes.length.toString(),
                      label: "Resumes Processed",
                      icon: <FileText className="w-6 h-6" />,
                      color: "from-emerald-500 to-green-600",
                      bgColor: "from-emerald-50 to-green-50",
                      delay: 2.8,
                    },
                    {
                      value: processingResumes.length.toString(),
                      label: "Currently Processing",
                      icon: <Clock className="w-6 h-6" />,
                      color: "from-amber-500 to-orange-600",
                      bgColor: "from-amber-50 to-orange-50",
                      delay: 3.0,
                    },
                  ].map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 30, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: stat.delay,
                        duration: 0.6,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{
                        y: -4,
                        transition: { duration: 0.3 },
                      }}
                      className="group">
                      <div
                        className={`relative p-6 rounded-2xl bg-gradient-to-br ${stat.bgColor} border border-white/60 shadow-lg group-hover:shadow-xl transition-all duration-300`}>
                        {}
                        <div className="absolute top-0 right-0 w-20 h-20 opacity-10 transform rotate-12 translate-x-4 -translate-y-4">
                          <div
                            className={`w-full h-full bg-gradient-to-br ${stat.color} rounded-2xl`}></div>
                        </div>

                        <div className="relative">
                          <div className="flex items-center justify-between mb-4">
                            <div className="text-gray-600">{stat.icon}</div>
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: 10 }}
                              transition={{ duration: 0.3 }}
                              className={`p-2 bg-gradient-to-br ${stat.color} rounded-xl shadow-lg`}>
                              <div className="w-3 h-3 bg-white rounded-full"></div>
                            </motion.div>
                          </div>

                          <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            transition={{
                              delay: stat.delay + 0.2,
                              duration: 0.5,
                            }}
                            className={`text-4xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-2`}>
                            {stat.value}
                          </motion.div>

                          <p className="text-sm font-medium text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                            {stat.label}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 3.2, duration: 0.6 }}
                  className="mt-8 pt-8 border-t border-gray-100">
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-4">
                      Complete your profile to unlock personalized insights
                    </p>
                    <div className="flex justify-center">
                      <div className="flex space-x-2">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{
                              delay: 3.4 + i * 0.1,
                              duration: 0.3,
                              type: "spring",
                              stiffness: 200,
                            }}
                            className={`w-2 h-2 rounded-full ${
                              i === 0
                                ? "bg-blue-500"
                                : i === 1 && hasResumes
                                ? "bg-green-500"
                                : "bg-gray-300"
                            }`}></motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
