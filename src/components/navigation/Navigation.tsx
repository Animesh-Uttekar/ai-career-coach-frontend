import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard as Dashboard,
} from "lucide-react";
import { Button } from "@/components/common/ui/button";
import { Avatar, AvatarFallback } from "@/components/common/ui/avatar";
import { Badge } from "@/components/common/ui/badge";
import { CaseyLogo } from "@/components/common/logo/CaseyLogo";
import { ROUTES } from "@/config/routes";
import { useAuth } from "../../hooks/useAuth";

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userProfile, isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const handleLogout = () => {
    console.log(" Force logout - clearing all data...");

    localStorage.clear();
    sessionStorage.clear();

    document.cookie.split(";").forEach((c) => {
      const eqPos = c.indexOf("=");
      const name = eqPos > -1 ? c.substr(0, eqPos) : c;
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    });

    console.log(" All local data cleared");
    console.log(" Redirecting to home...");

    window.location.href = "/";
  };

  const getNavigationItems = () => {
    if (!isAuthenticated) {
      return [];
    }

    if (location.pathname === ROUTES.HOME) {
      return [];
    }

    return [
      { path: "/dashboard", label: "Dashboard", icon: Dashboard },
      { path: ROUTES.PROFILE, label: "Profile", icon: User },
    ];
  };

  const navigationItems = getNavigationItems();

  const isActive = (path: string) => {
    if (path === ROUTES.HOME) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.0001, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/70 backdrop-blur-2xl border-b border-slate-200/30 shadow-xl shadow-slate-900/5"
            : "bg-white/40 backdrop-blur-xl border-b border-white/20"
        }`}>
        {}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {}
            <Link
              to={isAuthenticated ? "/dashboard" : ROUTES.HOME}
              className="group">
              {}
              <CaseyLogo
                size="sm"
                showText={false}
                animated={false}
                showShadow={false}
                showBackground={false}
                className="scale-220 max-sm:py-2.5 max-sm:px-1 ml-4 sm:p-1 lg:py-3 lg:ml-8 rounded-sm hover:scale-200 transition-transform duration-300 bg-white h-[2vh]"
              />
              {}
            </Link>

            {}
            {navigationItems.length > 0 && (
              <div className="hidden md:flex items-center">
                <div className="flex items-center space-x-1 lg:space-x-2 bg-white/60 backdrop-blur-xl rounded-2xl p-1.5 border border-white/40 shadow-lg shadow-slate-900/5">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);

                    return (
                      <motion.div
                        key={item.path}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="relative">
                        <Link
                          to={item.path}
                          className={`relative flex items-center space-x-2 px-4 lg:px-5 py-2.5 lg:py-3 rounded-xl text-sm lg:text-base font-medium transition-all duration-300 ${
                            active
                              ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25"
                              : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                          }`}>
                          <Icon size={18} className="lg:w-5 lg:h-5" />
                          <span className="hidden lg:block">{item.label}</span>
                          {active && (
                            <motion.div
                              layoutId="activeIndicator"
                              className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl -z-10"
                              transition={{ duration: 0.3, ease: "easeInOut" }}
                            />
                          )}
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {}
            <div className="hidden md:flex items-center space-x-3">
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  {}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center space-x-3 bg-white/60 backdrop-blur-xl rounded-2xl px-4 py-2 border border-white/40 shadow-lg shadow-slate-900/5">
                    <Avatar className="h-8 w-8 lg:h-9 lg:w-9 border-2 border-white/60 shadow-sm">
                      <AvatarFallback className="bg-gradient-to-br from-primary-500 to-primary-600 text-white text-sm font-bold">
                        {user?.user_metadata?.full_name
                          ?.charAt(0)
                          ?.toUpperCase() ||
                          userProfile?.full_name?.charAt(0)?.toUpperCase() ||
                          user?.email?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden lg:block">
                      <p className="text-sm font-medium text-slate-700">
                        {user?.user_metadata?.full_name?.split(" ")[0] ||
                          userProfile?.full_name?.split(" ")[0] ||
                          "User"}
                      </p>
                    </div>
                  </motion.div>

                  {}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={handleLogout}
                      variant="ghost"
                      size="sm"
                      className="h-13 px-4 rounded-xl bg-white/60 backdrop-blur-xl border border-white/40 text-slate-600 hover:text-red-600 hover:bg-red-50/60 transition-all duration-300 shadow-sm">
                      <LogOut size={18} />
                    </Button>
                  </motion.div>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={() => navigate("/auth/login")}
                      variant="ghost"
                      className="text-slate-600 hover:text-slate-900 hover:bg-white/60 backdrop-blur-xl rounded-xl border border-white/40 px-4 py-2 text-sm font-medium transition-all duration-300">
                      Sign In
                    </Button>
                  </motion.div>
                </div>
              )}
            </div>

            {}
            <div className="md:hidden">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(!isOpen)}
                  className="w-10 h-10 rounded-xl bg-white/60 backdrop-blur-xl border border-white/40 text-slate-600 hover:text-slate-900 hover:bg-white/80 transition-all duration-300 shadow-sm">
                  <motion.div
                    animate={{ rotate: isOpen ? 90 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}>
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                  </motion.div>
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.nav>

      {}
      <AnimatePresence>
        {isOpen && (
          <>
            {}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setIsOpen(false)}
            />

            {}
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 300,
                duration: 0.4,
              }}
              className="fixed top-0 right-0 h-full w-80 max-w-[90vw] bg-white/95 backdrop-blur-2xl border-l border-white/20 shadow-2xl z-50 md:hidden overflow-y-auto smooth-scroll">
              <div className="flex flex-col h-full">
                {}
                <div className="p-6 border-b border-slate-200/30">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      {isAuthenticated &&
                      (user?.user_metadata?.full_name ||
                        userProfile?.full_name) ? (
                        <div className="relative">
                          <div className="w-12 h-12 rounded-3xl bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 p-2.5 shadow-lg shadow-primary-500/25">
                            <div className="w-full h-full rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold text-lg">
                              {(
                                user?.user_metadata?.full_name ||
                                userProfile?.full_name
                              )
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          </div>
                          {}
                          <motion.div
                            animate={{
                              scale: [1, 1.2, 1],
                              opacity: [0.6, 1, 0.6],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 border-2 border-white shadow-lg"
                          />
                        </div>
                      ) : (
                        <CaseyLogo
                          size="md"
                          showText={false}
                          animated={true}
                          showShadow={false}
                          showBackground={false}
                        />
                      )}
                      <div>
                        <h2 className="text-lg font-bold text-slate-800">
                          {isAuthenticated
                            ? user?.user_metadata?.full_name?.split(" ")[0] ||
                              userProfile?.full_name?.split(" ")[0] ||
                              "User"
                            : "Welcome"}
                        </h2>
                        <p className="text-sm text-slate-500">
                          {isAuthenticated
                            ? user?.email
                            : "Career Intelligence Platform"}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                      className="w-10 h-10 rounded-xl bg-slate-100/60 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-all duration-300">
                      <X size={18} />
                    </Button>
                  </div>
                </div>

                {}
                <div className="flex-1 py-6 px-3">
                  <div className="space-y-2">
                    {navigationItems.map((item, index) => {
                      const Icon = item.icon;
                      const active = isActive(item.path);

                      return (
                        <motion.div
                          key={item.path}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}>
                          <Link
                            to={item.path}
                            className={`flex items-center space-x-3 px-4 py-4 rounded-2xl text-base font-medium transition-all duration-300 ${
                              active
                                ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25"
                                : "text-slate-600 hover:text-slate-900 hover:bg-white/60 backdrop-blur-sm"
                            }`}>
                            <Icon size={20} />
                            <span className="flex-1">{item.label}</span>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {}
                <div className="p-6 border-t border-slate-200/30">
                  {isAuthenticated ? (
                    <div className="space-y-4">
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}>
                        <Button
                          onClick={handleLogout}
                          variant="outline"
                          className="w-full flex items-center justify-center space-x-2 bg-white/60 backdrop-blur-xl border border-red-200/40 text-red-600 hover:text-red-700 hover:bg-red-50/60 rounded-xl py-3 transition-all duration-300">
                          <LogOut size={16} />
                          <span>Sign Out</span>
                        </Button>
                      </motion.div>
                      <p className="text-xs text-slate-400 text-center font-medium">
                        Casey AI v1.0 • Career Intelligence
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}>
                        <Button
                          onClick={() => {
                            setIsOpen(false);
                            navigate("/auth/login");
                          }}
                          variant="outline"
                          className="w-full text-slate-600 hover:text-slate-900 hover:bg-white/60 backdrop-blur-xl rounded-xl border border-white/40 py-3 transition-all duration-300">
                          Sign In
                        </Button>
                      </motion.div>
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}>
                        <Button
                          onClick={() => {
                            setIsOpen(false);
                            navigate("/auth/signup");
                          }}
                          className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl py-3 shadow-lg shadow-primary-500/25 border-0 transition-all duration-300">
                          Get Started
                        </Button>
                      </motion.div>
                      <p className="text-xs text-slate-400 text-center font-medium mt-4">
                        Casey AI v1.0 • Career Intelligence
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {}
      <div className="h-16 lg:h-16" />
    </>
  );
};
