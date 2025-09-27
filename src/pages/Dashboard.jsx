import React, { useState, useEffect } from "react";
import { Inspection, Supplement } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus, CheckCircle2, XCircle, Clock, TrendingUp, Shield, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [inspections, setInspections] = useState([]);
  const [supplements, setSupplements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [inspectionsData, supplementsData] = await Promise.all([
        Inspection.list("-created_date", 10),
        Supplement.list("-created_date", 5)
      ]);
      setInspections(inspectionsData);
      setSupplements(supplementsData);
    } catch (error) {
      console.error("Error loading data:", error);
    }
    setIsLoading(false);
  };

  const getStatusStats = () => {
    const approved = inspections.filter(i => i.status === 'approved').length;
    const nonApproved = inspections.filter(i => i.status === 'non_approved').length;
    const inProgress = inspections.filter(i => i.status === 'in_progress').length;
    
    return { approved, nonApproved, inProgress, total: inspections.length };
  };

  const stats = getStatusStats();

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              Compliance Dashboard
            </h1>
            <p className="text-slate-600 text-lg">
              Monitor food supplement regulatory compliance across EU markets
            </p>
          </div>
          <Link to={createPageUrl("NewInspection")}>
            <Button variant="default" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              新增檢查
            </Button>
          </Link>
        </div>

        {/* Stats Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>檢查狀態統計</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col p-4 rounded-lg bg-green-50 text-green-800">
                <div className="text-3xl font-bold">{stats.approved}</div>
                <div>已通過</div>
              </div>
              <div className="flex flex-col p-4 rounded-lg bg-yellow-50 text-yellow-800">
                <div className="text-3xl font-bold">{stats.inProgress}</div>
                <div>進行中</div>
              </div>
              <div className="flex flex-col p-4 rounded-lg bg-red-50 text-red-800">
                <div className="text-3xl font-bold">{stats.nonApproved}</div>
                <div>未通過</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Inspections List */}
        <Card>
          <CardHeader>
            <CardTitle>最新檢查</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div>載入中...</div>
            ) : (
              <div className="space-y-4">
                {inspections.map(inspection => (
                  <div key={inspection.id} className="p-4 rounded-lg bg-slate-50 shadow">
                    <div className="flex justify-between items-center">
                      <div className="text-lg font-semibold">{inspection.title}</div>
                      <div className="text-sm text-slate-500">{new Date(inspection.created_date).toLocaleDateString()}</div>
                    </div>
                    <div className="mt-2">
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${inspection.status === 'approved' ? 'bg-green-100 text-green-800' : inspection.status === 'non_approved' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {inspection.status === 'approved' && <CheckCircle2 className="w-4 h-4 inline-block mr-1" />}
                        {inspection.status === 'non_approved' && <XCircle className="w-4 h-4 inline-block mr-1" />}
                        {inspection.status === 'in_progress' && <Clock className="w-4 h-4 inline-block mr-1" />}
                        {inspection.status}
                      </span>
                    </div>
                    <div className="mt-4">
                      <Link to={createPageUrl("InspectionDetails", { id: inspection.id })} className="text-blue-600 hover:text-blue-800">
                        查看詳情
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Supplements List */}
        <Card>
          <CardHeader>
            <CardTitle>最新補充品</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div>載入中...</div>
            ) : (
              <div className="space-y-4">
                {supplements.map(supplement => (
                  <div key={supplement.id} className="p-4 rounded-lg bg-slate-50 shadow">
                    <div className="flex justify-between items-center">
                      <div className="text-lg font-semibold">{supplement.name}</div>
                      <div className="text-sm text-slate-500">{new Date(supplement.created_date).toLocaleDateString()}</div>
                    </div>
                    <div className="mt-2">
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${supplement.status === 'approved' ? 'bg-green-100 text-green-800' : supplement.status === 'non_approved' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {supplement.status === 'approved' && <CheckCircle2 className="w-4 h-4 inline-block mr-1" />}
                        {supplement.status === 'non_approved' && <XCircle className="w-4 h-4 inline-block mr-1" />}
                        {supplement.status === 'in_progress' && <Clock className="w-4 h-4 inline-block mr-1" />}
                        {supplement.status}
                      </span>
                    </div>
                    <div className="mt-4">
                      <Link to={createPageUrl("SupplementDetails", { id: supplement.id })} className="text-blue-600 hover:text-blue-800">
                        查看詳情
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}