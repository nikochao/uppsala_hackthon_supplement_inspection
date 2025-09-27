import React, { useState, useEffect, useCallback } from "react";
import { Inspection } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { CheckCircle2, XCircle, Clock, Search, Filter, Plus, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function Inspections() {
  const [inspections, setInspections] = useState([]);
  const [filteredInspections, setFilteredInspections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadInspections = async () => {
    setIsLoading(true);
    try {
      const data = await Inspection.list("-created_date");
      setInspections(data);
    } catch (error) {
      console.error("Error loading inspections:", error);
    }
    setIsLoading(false);
  };

  const filterInspections = useCallback(() => {
    let filtered = inspections;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(inspection =>
        inspection.supplement_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(inspection => inspection.status === statusFilter);
    }

    setFilteredInspections(filtered);
  }, [inspections, searchTerm, statusFilter]);

  useEffect(() => {
    loadInspections();
  }, []);

  useEffect(() => {
    filterInspections();
  }, [filterInspections]);

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "non_approved":
        return <XCircle className="w-5 h-5 text-red-600" />;
      case "in_progress":
        return <Clock className="w-5 h-5 text-amber-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      approved: "default",
      non_approved: "destructive",
      in_progress: "secondary"
    };
    
    const labels = {
      approved: "Approved",
      non_approved: "Non-Approved",
      in_progress: "In Progress"
    };

    return (
      <Badge variant={variants[status] || "secondary"}>
        {labels[status] || status}
      </Badge>
    );
  };

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              All Inspections
            </h1>
            <p className="text-slate-600 text-lg">
              Complete history of supplement compliance inspections
            </p>
          </div>
          <Link to={createPageUrl("NewInspection")}>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-5 h-5 mr-2" />
              New Inspection
            </Button>
          </Link>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Filter className="w-5 h-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search by supplement name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant={statusFilter === "all" ? "default" : "outline"}
                    onClick={() => setStatusFilter("all")}
                    className="whitespace-nowrap"
                  >
                    All ({inspections.length})
                  </Button>
                  <Button
                    variant={statusFilter === "in_progress" ? "default" : "outline"}
                    onClick={() => setStatusFilter("in_progress")}
                    className="whitespace-nowrap"
                  >
                    In Progress ({inspections.filter(i => i.status === 'in_progress').length})
                  </Button>
                  <Button
                    variant={statusFilter === "approved" ? "default" : "outline"}
                    onClick={() => setStatusFilter("approved")}
                    className="whitespace-nowrap"
                  >
                    Approved ({inspections.filter(i => i.status === 'approved').length})
                  </Button>
                  <Button
                    variant={statusFilter === "non_approved" ? "default" : "outline"}
                    onClick={() => setStatusFilter("non_approved")}
                    className="whitespace-nowrap"
                  >
                    Non-Approved ({inspections.filter(i => i.status === 'non_approved').length})
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Inspections List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i} className="border-0 shadow-lg animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2 flex-1">
                        <div className="h-5 bg-slate-200 rounded w-1/3"></div>
                        <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                        <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                      </div>
                      <div className="h-6 bg-slate-200 rounded w-20"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredInspections.length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="text-center py-12">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No Inspections Found</h3>
                <p className="text-slate-600 mb-6">
                  {searchTerm || statusFilter !== "all" 
                    ? "Try adjusting your search or filters"
                    : "You haven't created any inspections yet"
                  }
                </p>
                {!searchTerm && statusFilter === "all" && (
                  <Link to={createPageUrl("NewInspection")}>
                    <Button>Create Your First Inspection</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredInspections.map((inspection, index) => (
                <motion.div
                  key={inspection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            {getStatusIcon(inspection.status)}
                            <h3 className="text-xl font-semibold text-slate-900 truncate">
                              {inspection.supplement_name}
                            </h3>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-slate-600 mb-3">
                            <span>ID: {inspection.id.slice(0, 8)}</span>
                            <span>•</span>
                            <span>Step {inspection.current_step}/4</span>
                            <span>•</span>
                            <span>Created {format(new Date(inspection.created_date), "MMM d, yyyy")}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            {getStatusBadge(inspection.status)}
                            
                            {inspection.status === "in_progress" && (
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                                <span className="text-sm text-amber-600 font-medium">
                                  In Progress
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 ml-4">
                          {inspection.status === "in_progress" ? (
                            <Link to={createPageUrl("InspectionWorkflow") + `?id=${inspection.id}`}>
                              <Button variant="outline" className="flex items-center gap-2">
                                <Eye className="w-4 h-4" />
                                Continue
                              </Button>
                            </Link>
                          ) : (
                            <Link to={createPageUrl("InspectionWorkflow") + `?id=${inspection.id}`}>
                              <Button variant="outline" className="flex items-center gap-2">
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}