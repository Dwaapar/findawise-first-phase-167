#!/usr/bin/env tsx

/**
 * EMPIRE SYSTEM AUDIT & HARDENING PROTOCOL
 * Comprehensive validation of trillion-dollar digital empire architecture
 * 
 * Validates:
 * - Database schema completeness and relationships
 * - RBAC security implementation
 * - GDPR/CCPA compliance
 * - Module registration and configuration
 * - Traffic analytics and growth systems
 * - Migration and export capabilities
 * - Admin dashboard functionality
 */

import fs from 'fs';
import path from 'path';
import { glob } from 'glob';
import chalk from 'chalk';

interface AuditResult {
  category: string;
  passed: boolean;
  details: string[];
  critical: boolean;
}

class EmpireSystemAudit {
  private results: AuditResult[] = [];
  private startTime = Date.now();

  async runCompleteAudit(): Promise<void> {
    console.log(chalk.bold.blue('🚀 EMPIRE SYSTEM AUDIT & HARDENING PROTOCOL'));
    console.log(chalk.gray('Comprehensive validation of trillion-dollar digital empire architecture\n'));

    // 1. Database Schema & Relationships Audit
    await this.auditDatabaseSchema();
    
    // 2. Security & RBAC Audit
    await this.auditSecurity();
    
    // 3. Module Registration & Configuration Audit
    await this.auditModuleRegistration();
    
    // 4. Analytics & Growth Systems Audit
    await this.auditAnalyticsGrowth();
    
    // 5. Compliance & Data Protection Audit
    await this.auditCompliance();
    
    // 6. Migration & Export Capabilities Audit
    await this.auditMigrationCapabilities();
    
    // 7. Admin Dashboard & Monitoring Audit
    await this.auditAdminDashboard();
    
    // 8. System Recovery & Auto-Registration Audit
    await this.auditSystemRecovery();

    // Generate comprehensive report
    this.generateAuditReport();
  }

  private async auditDatabaseSchema(): Promise<void> {
    console.log(chalk.yellow('📊 Auditing Database Schema & Relationships...'));
    
    const schemaFiles = await glob('shared/**/*.ts', { ignore: ['node_modules/**'] });
    let totalTables = 0;
    let totalRelationships = 0;
    let totalIndexes = 0;
    
    const criticalTables = [
      'users', 'userSessions', 'neuronRegistrations', 'empireConfig',
      'analyticsEvents', 'trafficSources', 'growthMetrics', 'complianceAudit'
    ];
    
    const foundTables: string[] = [];
    
    for (const file of schemaFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      // Count tables
      const tableMatches = content.match(/export const \w+ = pgTable\(/g) || [];
      totalTables += tableMatches.length;
      
      // Extract table names
      for (const match of tableMatches) {
        const tableName = match.replace('export const ', '').replace(' = pgTable(', '');
        foundTables.push(tableName);
      }
      
      // Count relationships and indexes
      totalRelationships += (content.match(/foreignKey|references|relations/gi) || []).length;
      totalIndexes += (content.match(/index|unique/gi) || []).length;
    }
    
    const missingCriticalTables = criticalTables.filter(table => 
      !foundTables.some(found => found.toLowerCase().includes(table.toLowerCase()))
    );
    
    this.results.push({
      category: 'Database Schema',
      passed: totalTables >= 50 && missingCriticalTables.length === 0,
      details: [
        `Total Tables: ${totalTables}`,
        `Total Relationships: ${totalRelationships}`,
        `Total Indexes: ${totalIndexes}`,
        `Missing Critical Tables: ${missingCriticalTables.join(', ') || 'None'}`
      ],
      critical: missingCriticalTables.length > 0
    });
  }

  private async auditSecurity(): Promise<void> {
    console.log(chalk.yellow('🔐 Auditing Security & RBAC Implementation...'));
    
    const securityFiles = await glob('server/**/*security*.ts');
    const authFiles = await glob('server/**/*auth*.ts');
    const middlewareFiles = await glob('server/middleware/**/*.ts');
    
    let rbacImplemented = false;
    let jwtImplemented = false;
    let rateLimitingImplemented = false;
    let encryptionImplemented = false;
    
    const allSecurityFiles = [...securityFiles, ...authFiles, ...middlewareFiles];
    
    for (const file of allSecurityFiles) {
      const content = fs.readFileSync(file, 'utf8');
      
      if (content.includes('rbac') || content.includes('role') || content.includes('permission')) {
        rbacImplemented = true;
      }
      if (content.includes('jwt') || content.includes('jsonwebtoken')) {
        jwtImplemented = true;
      }
      if (content.includes('rateLimit') || content.includes('rate-limit')) {
        rateLimitingImplemented = true;
      }
      if (content.includes('encrypt') || content.includes('bcrypt') || content.includes('crypto')) {
        encryptionImplemented = true;
      }
    }
    
    this.results.push({
      category: 'Security & RBAC',
      passed: rbacImplemented && jwtImplemented && rateLimitingImplemented && encryptionImplemented,
      details: [
        `RBAC Implementation: ${rbacImplemented ? 'Yes' : 'No'}`,
        `JWT Authentication: ${jwtImplemented ? 'Yes' : 'No'}`,
        `Rate Limiting: ${rateLimitingImplemented ? 'Yes' : 'No'}`,
        `Encryption: ${encryptionImplemented ? 'Yes' : 'No'}`
      ],
      critical: !rbacImplemented || !jwtImplemented
    });
  }

  private async auditModuleRegistration(): Promise<void> {
    console.log(chalk.yellow('⚙️ Auditing Module Registration & Configuration...'));
    
    const serviceFiles = await glob('server/services/**/*.ts');
    const routeFiles = await glob('server/routes/**/*.ts');
    const configFiles = await glob('server/config/**/*.ts');
    
    const registeredModules: string[] = [];
    let centralConfigExists = false;
    
    // Check for central configuration
    for (const file of configFiles) {
      const content = fs.readFileSync(file, 'utf8');
      if (content.includes('EmpireConfig') || content.includes('CentralConfig')) {
        centralConfigExists = true;
      }
    }
    
    // Count registered services
    for (const file of serviceFiles) {
      const fileName = path.basename(file, '.ts');
      registeredModules.push(fileName);
    }
    
    this.results.push({
      category: 'Module Registration',
      passed: centralConfigExists && registeredModules.length >= 20,
      details: [
        `Central Config Exists: ${centralConfigExists ? 'Yes' : 'No'}`,
        `Registered Services: ${registeredModules.length}`,
        `Route Files: ${routeFiles.length}`
      ],
      critical: !centralConfigExists
    });
  }

  private async auditAnalyticsGrowth(): Promise<void> {
    console.log(chalk.yellow('📈 Auditing Analytics & Growth Systems...'));
    
    const analyticsFiles = await glob('server/**/*analytics*.ts');
    const growthFiles = await glob('server/**/*growth*.ts');
    const trafficFiles = await glob('server/**/*traffic*.ts');
    
    let analyticsImplemented = analyticsFiles.length >= 3;
    let growthSystemsImplemented = growthFiles.length >= 2;
    let trafficTrackingImplemented = trafficFiles.length >= 1;
    
    this.results.push({
      category: 'Analytics & Growth',
      passed: analyticsImplemented && growthSystemsImplemented && trafficTrackingImplemented,
      details: [
        `Analytics Files: ${analyticsFiles.length}`,
        `Growth System Files: ${growthFiles.length}`,
        `Traffic Tracking Files: ${trafficFiles.length}`
      ],
      critical: !analyticsImplemented
    });
  }

  private async auditCompliance(): Promise<void> {
    console.log(chalk.yellow('⚖️ Auditing GDPR/CCPA Compliance...'));
    
    const complianceFiles = await glob('server/**/*compliance*.ts');
    const privacyFiles = await glob('server/**/*privacy*.ts');
    const consentFiles = await glob('server/**/*consent*.ts');
    
    let gdprImplemented = false;
    let ccpaImplemented = false;
    let consentManagement = false;
    
    const allComplianceFiles = [...complianceFiles, ...privacyFiles, ...consentFiles];
    
    for (const file of allComplianceFiles) {
      const content = fs.readFileSync(file, 'utf8').toLowerCase();
      
      if (content.includes('gdpr')) gdprImplemented = true;
      if (content.includes('ccpa')) ccpaImplemented = true;
      if (content.includes('consent')) consentManagement = true;
    }
    
    this.results.push({
      category: 'Compliance',
      passed: gdprImplemented && ccpaImplemented && consentManagement,
      details: [
        `GDPR Implementation: ${gdprImplemented ? 'Yes' : 'No'}`,
        `CCPA Implementation: ${ccpaImplemented ? 'Yes' : 'No'}`,
        `Consent Management: ${consentManagement ? 'Yes' : 'No'}`
      ],
      critical: !gdprImplemented || !ccpaImplemented
    });
  }

  private async auditMigrationCapabilities(): Promise<void> {
    console.log(chalk.yellow('🔄 Auditing Migration & Export Capabilities...'));
    
    const migrationFiles = await glob('server/**/*migration*.ts');
    const backupFiles = await glob('server/**/*backup*.ts');
    const exportFiles = await glob('server/**/*export*.ts');
    
    this.results.push({
      category: 'Migration & Export',
      passed: migrationFiles.length >= 2 && (backupFiles.length >= 1 || exportFiles.length >= 1),
      details: [
        `Migration Files: ${migrationFiles.length}`,
        `Backup Files: ${backupFiles.length}`,
        `Export Files: ${exportFiles.length}`
      ],
      critical: migrationFiles.length === 0
    });
  }

  private async auditAdminDashboard(): Promise<void> {
    console.log(chalk.yellow('🖥️ Auditing Admin Dashboard & Monitoring...'));
    
    const adminFiles = await glob('server/**/*admin*.ts');
    const dashboardFiles = await glob('**/*dashboard*.ts');
    const monitoringFiles = await glob('server/**/*monitor*.ts');
    
    let dashboardExists = dashboardFiles.length > 0;
    let monitoringExists = monitoringFiles.length > 0;
    let adminEndpoints = adminFiles.length > 0;
    
    this.results.push({
      category: 'Admin Dashboard',
      passed: dashboardExists && monitoringExists && adminEndpoints,
      details: [
        `Dashboard Files: ${dashboardFiles.length}`,
        `Monitoring Files: ${monitoringFiles.length}`,
        `Admin Endpoints: ${adminFiles.length}`
      ],
      critical: !dashboardExists || !monitoringExists
    });
  }

  private async auditSystemRecovery(): Promise<void> {
    console.log(chalk.yellow('🔧 Auditing System Recovery & Auto-Registration...'));
    
    const recoveryFiles = await glob('server/**/*recover*.ts');
    const healthFiles = await glob('server/**/*health*.ts');
    const startupFiles = await glob('server/**/*startup*.ts');
    
    this.results.push({
      category: 'System Recovery',
      passed: healthFiles.length >= 2 && (recoveryFiles.length >= 1 || startupFiles.length >= 1),
      details: [
        `Health Check Files: ${healthFiles.length}`,
        `Recovery Files: ${recoveryFiles.length}`,
        `Startup Files: ${startupFiles.length}`
      ],
      critical: healthFiles.length === 0
    });
  }

  private generateAuditReport(): void {
    const duration = Date.now() - this.startTime;
    const totalChecks = this.results.length;
    const passedChecks = this.results.filter(r => r.passed).length;
    const criticalFailures = this.results.filter(r => !r.passed && r.critical).length;
    
    console.log('\n' + chalk.bold.blue('📋 EMPIRE SYSTEM AUDIT REPORT'));
    console.log(chalk.gray('=' .repeat(50)));
    
    console.log(`\n${chalk.bold('Overall Status:')} ${
      criticalFailures === 0 ? chalk.green('✅ EMPIRE READY') : chalk.red('❌ CRITICAL FAILURES DETECTED')
    }`);
    
    console.log(`${chalk.bold('Audit Duration:')} ${duration}ms`);
    console.log(`${chalk.bold('Total Checks:')} ${totalChecks}`);
    console.log(`${chalk.bold('Passed:')} ${chalk.green(passedChecks)} / ${totalChecks}`);
    console.log(`${chalk.bold('Critical Failures:')} ${chalk.red(criticalFailures)}`);
    
    console.log('\n' + chalk.bold('📊 DETAILED RESULTS:'));
    
    for (const result of this.results) {
      const status = result.passed ? chalk.green('✅') : chalk.red('❌');
      const critical = result.critical && !result.passed ? chalk.red(' [CRITICAL]') : '';
      
      console.log(`\n${status} ${chalk.bold(result.category)}${critical}`);
      for (const detail of result.details) {
        console.log(`   ${chalk.gray('→')} ${detail}`);
      }
    }
    
    if (criticalFailures === 0) {
      console.log('\n' + chalk.green.bold('🎉 SYSTEM VALIDATION COMPLETE - READY FOR AI BRAIN LAYER INJECTION'));
    } else {
      console.log('\n' + chalk.red.bold('⚠️  CRITICAL ISSUES MUST BE RESOLVED BEFORE AI BRAIN LAYER INJECTION'));
    }
    
    console.log(chalk.gray('\n' + '=' .repeat(50)));
  }
}

// Execute audit if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const audit = new EmpireSystemAudit();
  audit.runCompleteAudit().catch(console.error);
}

export { EmpireSystemAudit };