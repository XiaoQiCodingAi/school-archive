# Proposal: 权限配置优化

## 背景

学校档案管理系统的权限配置功能存在问题：配置某个老师的权限后，权限没有生效。

## 问题分析

### 当前权限系统架构

1. **TeacherPermission 表** - 存储教师对班级的权限
   - teacherId: 教师ID
   - classId: 班级ID
   - canView: 可查看
   - canEdit: 可编辑
   - canDelete: 可删除

2. **TeacherScopeGuard** - 教师范围守卫
   - 管理员/领导：不限制访问
   - 教师：根据权限表过滤可访问的班级

3. **权限检查流程**
   - 请求 → JWT验证 → TeacherScopeGuard → 设置 allowedClassIds → Controller → Service

### 发现的问题

1. **权限配置界面**：前端 Transfer 组件配置班级后，权限详情中 canEdit/canDelete 默认都是 false
2. **权限守卫逻辑**：只检查 canView，没有检查 canEdit/canDelete
3. **教师用户判断**：需要确认用户角色是否正确设置为 TEACHER

### 待验证问题

1. 权限配置后数据库是否正确保存？
2. TeacherScopeGuard 是否正确获取到用户信息？
3. allowedClassIds 是否正确传递到 Service 层？

## 目标

1. 修复权限配置不生效的问题
2. 完善权限检查逻辑（区分查看/编辑/删除权限）
3. 添加权限配置的测试用例

## 范围

### 包含
- 权限配置后端逻辑修复
- 权限守卫完善
- 前端权限配置界面优化

### 不包含
- 新的权限类型
- 权限继承
- 权限组功能

## 方法

1. 检查权限配置流程的每个环节
2. 添加调试日志定位问题
3. 修复发现的问题
4. 完善权限检查逻辑
