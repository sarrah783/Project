import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Delete,
  Put,
  NotFoundException,
} from '@nestjs/common';
import { FeeService } from './fee.service';

@Controller('fees')
export class FeeController {
  constructor(private readonly feeService: FeeService) {}


  @Post('tab-setting')
  createTabSetting(@Body('name') name: string) {
    return this.feeService.createTabSetting(name);
  }
  @Get('tab-setting')
  getTabSettings() {
    return this.feeService.getTabSettings();
  }
  @Post('manage-setting')
  createManageSetting(
    @Body('name') name: string,
    @Body('tabSettingId') tabSettingId: string,
  ) {
    return this.feeService.createManageSetting(name, tabSettingId);
  }
  @Get('manage-setting')
  getManageSettings() {
    return this.feeService.getManageSettings();
  }
  @Post('honoraires')
  async createHonoraire(
    @Body() body: { manageSettingId: string; min?: number; flatRate?: number; hour?: number },
  ) {
    const { manageSettingId, min, flatRate, hour } = body;
      return await this.feeService.createHonoraire(manageSettingId, { min, flatRate, hour });
  }
  @Get('honoraires')
  async getHonoraires() {
  
      return await this.feeService.getHonoraires();
 
  }
  // ---- UPDATE ----

  @Put('tab-setting/:id')
  updateTabSetting(@Param('id') id: string, @Body('name') name: string) {
    return this.feeService.updateTabSetting(id, name);
  }

  @Put('manage-setting/:id')
  updateManageSetting(
    @Param('id') id: string,
    @Body() body: { name: string; tabSettingId: string },
  ) {
    return this.feeService.updateManageSetting(id, body.name, body.tabSettingId);
  }

  @Put('honoraires/:id')
  updateFees(
    @Param('id') id: string,
    @Body() data: { min?: number; flatRate?: number; hour?: number },
  ) {
    return this.feeService.updateFees(id, data);
  }

  // ---- DELETE ----

  @Delete('tab-setting/:id')
  deleteTabSetting(@Param('id') id: string) {
    return this.feeService.deleteTabSetting(id);
  }

  @Delete('manage-setting/:id')
  deleteManageSetting(@Param('id') id: string) {
    return this.feeService.deleteManageSetting(id);
  }

  @Delete('honoraires/:id')
  deleteFees(@Param('id') id: string) {
    return this.feeService.deleteFees(id);
  }
  @Get(':numbercase/contrat')
  async getContractByNumbercase(@Param('numbercase') numbercase: string) {
    try {
      const contract = await this.feeService.getContractByNumbercase(numbercase);
      if (!contract) {
        throw new NotFoundException('Contract not found');
      }
      return contract;
    } catch (error) {
      throw new NotFoundException(error.message || 'Contract not found');
    }
  }
}
