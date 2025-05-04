import { 
  Body, 
  Controller, 
  UploadedFile, 
  UseInterceptors, 
  BadRequestException, 
  Get,
  Param,
  Put,
  Post,
  Req,
  Delete,
  Patch
} from '@nestjs/common';
import { LawyerService } from './lawyer.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MailService } from 'src/user/mail.service';
import { UserService } from 'src/user/user.service';
import { CreateAppointmentDto, CreateAssistantDto, CreateAvailabilityDto, CreateCaseDto, CreateClientByLawyerDto, CreateOfficeDto, UpdateAssistantDto, UpdateLawyerProfileDto } from './dto/profile.dto';
import { CaseType } from '@prisma/client';
@Controller('lawyer')
export class LawyerController {
  constructor(private readonly lawyerService: LawyerService    , private readonly userService: UserService,  
    private readonly mailService: MailService,) {}
    @Get('profile')
    async getProfile(@Req() req) {
      const userId = req.user.id;
      return this.lawyerService.getLawyerProfileByUserId(userId);
    }
    @Get('profiles')
    async getAllProfileLawyers() {
      return this.lawyerService.getAllProfileLawyers();
    }
    @Put('profile')
    @UseInterceptors(FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/profiles',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `profile-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    
      fileFilter: (req, file, callback) => {
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!allowedMimeTypes.includes(file.mimetype)) {
          return callback(new BadRequestException('Only .jpeg, .jpg, and .png files are allowed!'), false);
        }
        callback(null, true);
      },
    }))
    async updateProfile(
      @Req() req,
      @Body() updateData: UpdateLawyerProfileDto,
      @UploadedFile() image?: Express.Multer.File
    ) {
      const userId = req.user.id;
      return this.lawyerService.updateLawyerProfileByUserId(
        userId,
        {
          user: {
            firstname: updateData.firstname,
            lastname: updateData.lastname,
            email: updateData.email,
            phone: updateData.phone
          },
          lawyer: {
            description: updateData.description,
            website: updateData.website,
            licenseNumber: updateData.licenseNumber,
            experience: updateData.experience,
            categoryId: updateData.categoryId
          }
        },
        image
      );
    }
  @Get('documents/:lawyerId')
  async getLawyerDocuments(@Param('lawyerId') lawyerId: string) {
    return this.lawyerService.getLawyerDocuments(lawyerId);
  }
  @Put(':id')
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/profiles',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        callback(null, `profile-${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, callback) => {
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(new BadRequestException('Only .jpeg, .jpg, and .png files are allowed!'), false);
      }
      callback(null, true);
    },
  }))
  async updateLawyer(
    @Param('id') id: string,
    @Body() data: UpdateLawyerProfileDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const {description, licenseNumber, website, categoryId, ...userData } = data;
    return this.lawyerService.updateLawyer(
      id,
      userData,
      { description, licenseNumber, website, categoryId },
       image
    );
  }
  @Post(':lawyerId/assistants')
async createAssistant(
  @Param('lawyerId') lawyerId: string,
  @Body() data: CreateAssistantDto,
) {
  return this.lawyerService.createAssistant(lawyerId, data);
}

@Get(':lawyerId/assistants')
async getAssistants(@Param('lawyerId') lawyerId: string) {
  return this.lawyerService.getLawyerAssistants(lawyerId);
}

@Put(':lawyerId/assistants/:assistantId')
async updateAssistant(
  @Param('assistantId') assistantId: string,
  @Body() data: UpdateAssistantDto,
) {
  return this.lawyerService.updateAssistant(assistantId, data);
}
@Patch(':lawyerId/assistants/:assistantId/toggle')
async toggleAssistantStatus(@Param('assistantId') assistantId: string) {
  return this.lawyerService.toggleAssistantStatus(assistantId);
}
@Delete(':lawyerId/assistants/:assistantId')
async deleteAssistant(@Param('assistantId') assistantId: string) {
  return this.lawyerService.deleteAssistant(assistantId);
}

@Post(':lawyerId/clients')
async addClientForLawyer(
  @Req() req,
  @Body() dto: CreateClientByLawyerDto,
) {
  const lawyerUserId = req.user.id;
  return this.lawyerService.createClient(lawyerUserId, dto);
}
@Get(':lawyerId/clients')
async getclients(@Param('lawyerId') lawyerId: string) {
  return this.lawyerService.getClientsByLawyer(lawyerId);
}
@Post(':lawyerId/cases')
async createCase(
  @Req() req,
  @Body() data: {
    numbercase: string;
    title: string;
    description?: string;
    legalMatterName: string;
    type: CaseType;
    intervention?: string;
    priority?: string;
    clientEmail: string;
    lawyeradvEmail?: string;
    clientadvEmail?: string;
    participants?: string[];
  }
) {
  const lawyerUserId = req.user.id;
  return this.lawyerService.createCase(lawyerUserId, data);
}

@Get(':userId/cases')
async getCasesByLawyer(@Param('userId') userId: string) {
  return this.lawyerService.getSimplifiedCases(userId);
}
@Get('cases/:numbercase')
async getCaseByNumbercase(@Param('numbercase') numbercase: string) {
  const caseData = await this.lawyerService.getCaseByNumbercase(numbercase);
  return caseData;
}

@Post('/cases/:caseNumber/notes')
async createNoteByNumber(
  @Param('caseNumber') caseNumber: string,
  @Body() noteData: {
    content: string;
    isVisibleToClient?: boolean;
    relatedPerson?: string;
  }
) {
  return this.lawyerService.createNote({
    caseNumber, 
    ...noteData  
  });
}

@Put('notes/:noteId')
async updateNote(
  @Param('noteId') noteId: string,
  @Body() data: {
    content?: string;
    isVisibleToClient?: boolean;
    relatedPerson?: string;
  }
) {
  return this.lawyerService.updateNote(noteId, data);
}

@Delete('notes/:noteId')
async deleteNote(@Param('noteId') noteId: string) {
  return this.lawyerService.deleteNote(noteId);
}
@Post('offices')
@UseInterceptors(
  FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/offices',
      filename: (req, file, callback) => {
        const uniqueSuffix =
          Date.now() + '-' + Math.round(Math.random() * 1e9);
        callback(null, `office-${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, callback) => {
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(
          new BadRequestException(
            'Only .jpeg, .jpg, and .png files are allowed!',
          ),
          false,
        );
      }
      callback(null, true);
    },
  }),
)
async createOffice(
  @Req() req,
  @Body() data: CreateOfficeDto,
  @UploadedFile() image?: Express.Multer.File,
) {
  const lawyerUserId = req.user.id;
  return this.lawyerService.createOffice(lawyerUserId, {
    ...data,
    image: image?.filename,
  });
}
@Get('my-office')
async getOffices(@Req() req) {
  const userId = req.user.id;
  return this.lawyerService.getOfficesByUserId(userId);
}
@Get('availability/:lawyerUserId')
async getAvailabilityByLawyer(@Param('lawyerUserId') lawyerUserId: string) {
  return this.lawyerService.getAvailabilityByLawyer(lawyerUserId);
}
@Get('appointment/:lawyerUserId')
async getAppointmentByLawyer(@Param('lawyerUserId') lawyerUserId: string) {
  return this.lawyerService.getAppointmentByLawyer(lawyerUserId);
}
@Post(':lawyerId/availability')
async createavailability(
  @Req() req,
  @Body() data: CreateAvailabilityDto,
) {
  const lawyerId = req.user.id;
  return this.lawyerService.createAvailabilityByLawyer(lawyerId, data);
}
@Post(':lawyerId/appointment')
async createAppointment(
  @Req() req, 
  @Body() data: CreateAppointmentDto,
) {
  const lawyerUserId = req.user.id; 
  return this.lawyerService.createAppointment(lawyerUserId, data);
}
@Get('appointments-by-date/:lawyerUserId')
async getAppointmentByDate(@Param('lawyerUserId') lawyerUserId: string, @Req() req) {
  return this.lawyerService.getAppointmentBydate(lawyerUserId);
}
@Put('appointment/:appointmentId')
async updateAppointment(
  @Req() req,
  @Param('appointmentId') appointmentId: string,
  @Body() data: {
    subject?: string;
    Date?: string;
    startTime?: string;
    description?: string;
    appointmentType?: string;
    caseId?: string;
    duration?: number;
    visibleToClient?: boolean;
  },
) {
  const lawyerUserId = req.user.id;
  return this.lawyerService.updateAppointment(lawyerUserId, appointmentId, data); 
}

@Put('case/:caseId/status')
async updateCaseStatus(
  @Req() req,
  @Param('caseId') caseId: string,
  @Body() body: { status: string },
) {
  const lawyerId = req.user.id;
  const { status } = body;
  return this.lawyerService.updateStatusCase(lawyerId, caseId, status);
}

}

