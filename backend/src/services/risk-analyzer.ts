interface RiskFactor {
  type: 'security' | 'complexity' | 'testing' | 'breaking' | 'performance';
  severity: 'low' | 'medium' | 'high';
  description: string;
  file?: string;
}

interface RiskAnalysis {
  level: 'low' | 'medium' | 'high';
  score: number; // 0-100
  factors: RiskFactor[];
  recommendations: string[];
}

export class RiskAnalyzer {
  static analyze(prData: any, filesChanged: any[]): RiskAnalysis {
    const factors: RiskFactor[] = [];
    let totalScore = 0;
    
    // Check for security-sensitive files
    const securityPatterns = [
      /auth/i,
      /password/i,
      /secret/i,
      /token/i,
      /crypto/i,
      /security/i,
      /\.env/,
      /config.*prod/i,
      /permission/i,
      /role/i,
      /acl/i,
    ];
    
    for (const file of filesChanged) {
      for (const pattern of securityPatterns) {
        if (pattern.test(file.filename)) {
          factors.push({
            type: 'security',
            severity: 'high',
            description: 'Modifies security-sensitive file',
            file: file.filename,
          });
          totalScore += 25;
          break;
        }
      }
    }
    
    // Check for missing tests
    const sourceFiles = filesChanged.filter(f => 
      /\.(ts|tsx|js|jsx|py|go|java|rb)$/.test(f.filename) &&
      !/(test|spec|__tests__|__mocks__)/.test(f.filename)
    );
    
    const testFiles = filesChanged.filter(f =>
      /(test|spec|__tests__)/.test(f.filename)
    );
    
    if (sourceFiles.length > 0 && testFiles.length === 0) {
      factors.push({
        type: 'testing',
        severity: 'medium',
        description: `${sourceFiles.length} source file(s) modified without corresponding tests`,
      });
      totalScore += 15;
    }
    
    // Check for large PRs
    const totalChanges = prData.additions + prData.deletions;
    if (totalChanges > 500) {
      factors.push({
        type: 'complexity',
        severity: totalChanges > 1000 ? 'high' : 'medium',
        description: `Large PR with ${totalChanges} lines changed across ${filesChanged.length} files`,
      });
      totalScore += totalChanges > 1000 ? 25 : 15;
    }
    
    // Check for database migrations
    const migrationFiles = filesChanged.filter(f =>
      /migration|schema|\.sql$/i.test(f.filename)
    );
    
    if (migrationFiles.length > 0) {
      factors.push({
        type: 'breaking',
        severity: 'high',
        description: 'Contains database migrations that may require coordination',
        file: migrationFiles[0].filename,
      });
      totalScore += 20;
    }
    
    // Check for config changes
    const configFiles = filesChanged.filter(f =>
      /(config|settings|\.env|\.yaml|\.yml|\.json)$/i.test(f.filename) &&
      !f.filename.includes('package')
    );
    
    if (configFiles.length > 0) {
      factors.push({
        type: 'breaking',
        severity: 'medium',
        description: 'Modifies configuration files',
        file: configFiles[0].filename,
      });
      totalScore += 10;
    }
    
    // Check for dependency changes
    const depFiles = filesChanged.filter(f =>
      /(package\.json|requirements\.txt|go\.mod|Cargo\.toml|pom\.xml|Gemfile)$/.test(f.filename)
    );
    
    if (depFiles.length > 0) {
      factors.push({
        type: 'complexity',
        severity: 'low',
        description: 'Updates dependencies',
        file: depFiles[0].filename,
      });
      totalScore += 5;
    }
    
    // Check for performance-sensitive areas
    const perfPatterns = [
      /index/i,
      /cache/i,
      /queue/i,
      /worker/i,
      /batch/i,
      /bulk/i,
      /loop/i,
    ];
    
    for (const file of filesChanged) {
      for (const pattern of perfPatterns) {
        if (pattern.test(file.filename) && file.additions > 20) {
          factors.push({
            type: 'performance',
            severity: 'medium',
            description: 'Modifies performance-sensitive code',
            file: file.filename,
          });
          totalScore += 10;
          break;
        }
      }
    }
    
    // Cap score at 100
    totalScore = Math.min(totalScore, 100);
    
    // Determine level
    let level: 'low' | 'medium' | 'high' = 'low';
    if (totalScore >= 60) level = 'high';
    else if (totalScore >= 30) level = 'medium';
    
    // Generate recommendations
    const recommendations = generateRecommendations(factors);
    
    return {
      level,
      score: totalScore,
      factors: factors.slice(0, 5), // Limit to top 5 factors
      recommendations,
    };
  }
}

function generateRecommendations(factors: RiskFactor[]): string[] {
  const recommendations: string[] = [];
  
  const hasSecurityRisk = factors.some(f => f.type === 'security');
  const hasTestingRisk = factors.some(f => f.type === 'testing');
  const hasComplexityRisk = factors.some(f => f.type === 'complexity');
  const hasBreakingRisk = factors.some(f => f.type === 'breaking');
  
  if (hasSecurityRisk) {
    recommendations.push('Request security team review for auth-related changes');
  }
  
  if (hasTestingRisk) {
    recommendations.push('Consider adding unit or integration tests before merging');
  }
  
  if (hasComplexityRisk) {
    recommendations.push('Break down into smaller PRs if possible for easier review');
  }
  
  if (hasBreakingRisk) {
    recommendations.push('Coordinate deployment timing with dependent services');
  }
  
  if (factors.length === 0) {
    recommendations.push('No significant risks detected - proceed with standard review');
  }
  
  return recommendations;
}
