
import React, { useState } from "react";
import { Card } from "../common/ui/card";
import { Button } from "../common/ui/button";
import { Badge } from "../common/ui/badge";
import { Search, MapPin, DollarSign, Filter, X, Briefcase } from "lucide-react";
import type { JobSearchParams } from "../../services/jobsApi";

interface JobSearchFormProps {
  onSearch: (params: JobSearchParams) => void;
  loading?: boolean;
  initialKeywords?: string[];
  initialLocation?: string;
  className?: string;
}

export const JobSearchForm: React.FC<JobSearchFormProps> = ({
  onSearch,
  loading = false,
  initialKeywords = [],
  initialLocation = "",
  className = "",
}) => {
  const [keywords, setKeywords] = useState<string[]>(initialKeywords);
  const [keywordInput, setKeywordInput] = useState("");
  const [location, setLocation] = useState(initialLocation);
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [contractType, setContractType] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim();
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords([...keywords, trimmed]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const handleKeywordKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const searchParams: JobSearchParams = {
      keywords: keywords.length > 0 ? keywords : undefined,
      location: location.trim() || undefined,
      salary_min: salaryMin ? parseInt(salaryMin) : undefined,
      salary_max: salaryMax ? parseInt(salaryMax) : undefined,
      contract_type: contractType || undefined,
      results_per_page: 20,
      page: 1,
      sort_by: "relevance",
    };

    onSearch(searchParams);
  };

  const clearFilters = () => {
    setKeywords([]);
    setKeywordInput("");
    setLocation("");
    setSalaryMin("");
    setSalaryMax("");
    setContractType("");
  };

  const hasFilters =
    keywords.length > 0 || location || salaryMin || salaryMax || contractType;

  return (
    <Card className={`p-4 sm:p-6 ${className}`}>
      <form onSubmit={handleSearch} className="space-y-4">
        {}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Job Keywords
          </label>

          {}
          {keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="px-3 py-1 bg-blue-100 text-blue-800 flex items-center gap-1">
                  {keyword}
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(keyword)}
                    className="ml-1 hover:bg-blue-200 rounded-full p-0.5">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyPress={handleKeywordKeyPress}
                placeholder="e.g., React, Python, Manager..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <Button
              type="button"
              onClick={handleAddKeyword}
              disabled={!keywordInput.trim()}
              variant="outline"
              className="px-4">
              Add
            </Button>
          </div>
        </div>

        {}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Location
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., London, Manchester, Remote"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-blue-600 hover:text-blue-700 p-0">
            <Filter className="w-4 h-4 mr-1" />
            {showAdvanced ? "Hide" : "Show"} Advanced Filters
          </Button>

          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              className="text-sm text-gray-600 hover:text-gray-700 p-0">
              Clear All
            </Button>
          )}
        </div>

        {}
        {showAdvanced && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            {}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Salary Range
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    placeholder="Min"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    placeholder="Max"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Contract Type
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white">
                  <option value="">All Types</option>
                  <option value="permanent">Permanent</option>
                  <option value="contract">Contract</option>
                  <option value="full_time">Full Time</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {}
        <div className="pt-4">
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3">
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Searching Jobs...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <Search className="w-4 h-4 mr-2" />
                Search Jobs
              </div>
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default JobSearchForm;
