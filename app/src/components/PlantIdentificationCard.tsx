import React from 'react';
import {
  Sprout,
  Cloud,
  Droplets,
  Sun,
  Thermometer,
  Bug,
  AlertCircle,
  Calendar,
  Scissors,
  Lightbulb,
  Leaf,
  Apple,
  Zap,
  BookOpen
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface PlantInfoData {
  commonName: string;
  scientificName: string;
  family: string;
  confidence: number;
  climate: string[];
  soilType: string[];
  waterNeeds: string;
  sunlight: string;
  growingSeasons: string[];
  temperature: { min: number; max: number };
  daysToMaturity: number | null;
  spacing: string;
  fertilizer: string;
  pests: string[];
  diseases: string[];
  harvestMonths: string[];
  uses: string[];
}

interface PlantIdentificationCardProps {
  data: PlantInfoData;
}

export const PlantIdentificationCard: React.FC<PlantIdentificationCardProps> = ({ data }) => {
  const getConfidenceBadgeColor = (confidence: number) => {
    if (confidence >= 0.9) return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    if (confidence >= 0.75) return 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/30';
    if (confidence >= 0.6) return 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30';
    return 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30';
  };

  return (
    <div className="space-y-4">
      {/* Header Section */}
      <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Plant Identified</h3>
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-1">{data.commonName}</h2>
              <p className="text-sm italic text-muted-foreground">{data.scientificName}</p>
              <p className="text-xs text-muted-foreground mt-1">Family: {data.family}</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                {Math.round(data.confidence * 100)}%
              </div>
              <Badge className={cn('mt-2', getConfidenceBadgeColor(data.confidence))}>
                {data.confidence >= 0.9 ? 'Perfect Match' : data.confidence >= 0.75 ? 'Excellent' : data.confidence >= 0.6 ? 'Good' : 'Fair'}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs for detailed information */}
      <Tabs defaultValue="growing" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-muted/50">
          <TabsTrigger value="growing" className="text-xs sm:text-sm">Growing</TabsTrigger>
          <TabsTrigger value="cultivation" className="text-xs sm:text-sm">Cultivation</TabsTrigger>
          <TabsTrigger value="health" className="text-xs sm:text-sm">Health</TabsTrigger>
          <TabsTrigger value="usage" className="text-xs sm:text-sm">Usage</TabsTrigger>
        </TabsList>

        {/* Growing Conditions Tab */}
        <TabsContent value="growing" className="space-y-3 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Climate */}
            <Card className="border-cyan-500/20 bg-cyan-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Cloud className="w-5 h-5 text-cyan-600 dark:text-cyan-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Climate</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {data.climate.map((c) => (
                        <Badge key={c} variant="secondary" className="text-xs">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Temperature */}
            <Card className="border-orange-500/20 bg-orange-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Thermometer className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Temperature Range</p>
                    <p className="text-sm font-semibold mt-2">
                      {data.temperature.min}°C to {data.temperature.max}°C
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Optimal growth conditions
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sunlight */}
            <Card className="border-yellow-500/20 bg-yellow-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Sun className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Sunlight</p>
                    <p className="text-sm font-semibold mt-2">{data.sunlight}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Water Needs */}
            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Droplets className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Water Needs</p>
                    <p className="text-sm font-semibold mt-2">{data.waterNeeds}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Growing Seasons */}
          <Card className="border-purple-500/20">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Growing Seasons</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {data.growingSeasons.map((season) => (
                      <Badge key={season} className="bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/30">
                        {season}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cultivation Tab */}
        <TabsContent value="cultivation" className="space-y-3 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Soil Type */}
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Sprout className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Soil Type</p>
                    <ul className="space-y-1 mt-2">
                      {data.soilType.map((soil, idx) => (
                        <li key={idx} className="text-sm text-foreground">
                          • {soil}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Spacing */}
            <Card className="border-teal-500/20 bg-teal-500/5">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Scissors className="w-5 h-5 text-teal-600 dark:text-teal-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Plant Spacing</p>
                    <p className="text-sm font-semibold mt-2">{data.spacing}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Fertilizer */}
          <Card className="border-green-500/20">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Fertilizer Requirements</p>
                  <p className="text-sm font-semibold mt-2">{data.fertilizer}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Maturity */}
          {data.daysToMaturity && (
            <Card className="border-indigo-500/20">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Days to Maturity</p>
                    <p className="text-sm font-semibold mt-2">{data.daysToMaturity} days</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Health Risks Tab */}
        <TabsContent value="health" className="space-y-3 mt-4">
          {/* Pests */}
          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Bug className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Common Pests</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {data.pests.map((pest, idx) => (
                      <Badge key={idx} variant="outline" className="bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30">
                        {pest}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Diseases */}
          <Card className="border-rose-500/20 bg-rose-500/5">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Common Diseases</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {data.diseases.map((disease, idx) => (
                      <Badge key={idx} variant="outline" className="bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30">
                        {disease}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Tab */}
        <TabsContent value="usage" className="space-y-3 mt-4">
          {/* Harvest Months */}
          <Card className="border-lime-500/20 bg-lime-500/5">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Apple className="w-5 h-5 text-lime-600 dark:text-lime-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Harvest Months</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {data.harvestMonths.map((month, idx) => (
                      <Badge key={idx} className="bg-lime-500/20 text-lime-700 dark:text-lime-300 border-lime-500/30">
                        {month}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Uses */}
          <Card className="border-violet-500/20">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-violet-600 dark:text-violet-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Common Uses</p>
                  <ul className="space-y-1 mt-2">
                    {data.uses.map((use, idx) => (
                      <li key={idx} className="text-sm text-foreground">
                        • {use}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Info Banner */}
      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="pt-4">
          <p className="text-xs text-muted-foreground">
            ℹ️ This plant information is based on the identified species. For specific cultivation advice for your region, consult your local agricultural extension office.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
