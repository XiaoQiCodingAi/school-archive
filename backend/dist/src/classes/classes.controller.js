"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassesController = void 0;
const common_1 = require("@nestjs/common");
const classes_service_1 = require("./classes.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const user_entity_1 = require("../entities/user.entity");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const teacher_permission_entity_1 = require("../entities/teacher-permission.entity");
let ClassesController = class ClassesController {
    classesService;
    permissionRepository;
    constructor(classesService, permissionRepository) {
        this.classesService = classesService;
        this.permissionRepository = permissionRepository;
    }
    create(createClassDto) {
        return this.classesService.create(createClassDto);
    }
    findAll(page, pageSize, isActive, keyword) {
        return this.classesService.findAll(page ? parseInt(page) : 1, pageSize ? parseInt(pageSize) : 10, isActive === 'true' ? true : isActive === 'false' ? false : undefined, keyword);
    }
    async getAll(req) {
        const user = req.user;
        if (user.role === user_entity_1.UserRole.ADMIN || user.role === user_entity_1.UserRole.LEADER) {
            return this.classesService.getAll();
        }
        if (user.role === user_entity_1.UserRole.TEACHER) {
            const permissions = await this.permissionRepository.find({
                where: { teacherId: user.userId, canView: true },
                relations: ['class'],
            });
            return permissions
                .map((p) => p.class)
                .filter((c) => c && c.isActive)
                .sort((a, b) => a.name.localeCompare(b.name));
        }
        return [];
    }
    async findOne(id, req) {
        const user = req.user;
        if (user.role === user_entity_1.UserRole.ADMIN || user.role === user_entity_1.UserRole.LEADER) {
            return this.classesService.findOne(id);
        }
        if (user.role === user_entity_1.UserRole.TEACHER) {
            const permission = await this.permissionRepository.findOne({
                where: { teacherId: user.userId, classId: id, canView: true },
                relations: ['class'],
            });
            if (!permission || !permission.class) {
                throw new common_1.ForbiddenException('您没有权限查看此班级');
            }
            return permission.class;
        }
        throw new common_1.ForbiddenException('您没有权限查看此班级');
    }
    update(id, updateClassDto) {
        return this.classesService.update(id, updateClassDto);
    }
    remove(id) {
        return this.classesService.remove(id);
    }
};
exports.ClassesController = ClassesController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [classes_service_1.CreateClassDto]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.LEADER),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('pageSize')),
    __param(2, (0, common_1.Query)('isActive')),
    __param(3, (0, common_1.Query)('keyword')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('all'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "getAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, classes_service_1.UpdateClassDto]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "remove", null);
exports.ClassesController = ClassesController = __decorate([
    (0, common_1.Controller)('classes'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(1, (0, typeorm_1.InjectRepository)(teacher_permission_entity_1.TeacherPermission)),
    __metadata("design:paramtypes", [classes_service_1.ClassesService,
        typeorm_2.Repository])
], ClassesController);
//# sourceMappingURL=classes.controller.js.map