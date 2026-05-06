import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';

import { PaginationDto } from '../common';
import { PrismaService } from '../prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {

    constructor(private prisma: PrismaService) {}

    async create(createProductDto: CreateProductDto) {
        const product = await this.prisma.product.create({
            data: createProductDto as any
        })
        return product
    }

    async findAll(paginationDto: PaginationDto) {
        const { page, limit } = paginationDto
        const totalProducts = await this.prisma.product.count({ where: { available: true }})
        const lastPage = Math.ceil(totalProducts / limit!)

        if (page! > lastPage) throw new BadRequestException(`Page ${page} exceeds the last page (${lastPage})`);

        return {
            data: await this.prisma.product.findMany({
                skip: (page! - 1) * limit!,
                take: limit!,
                where: { available: true }
            }),
            meta: {
                totalProducts,
                page,
                lastPage
            }
        }
    }

    async findOne(id: number) {
        const product = await this.prisma.product.findFirst({
            where: { id, available: true }
        })
        if ( !product ) throw new NotFoundException(`The product with id: ${id} not exist or is not available.`);

        return product
    }

    async update(id: number, updateProductDto: UpdateProductDto) {

        const { id: _, ...data } = updateProductDto

        await this.findOne(id);
        return await this.prisma.product.update({
            where: { id },
            data
        })
    }

    async remove(id: number) {
        await this.findOne(id)
        const product = await this.prisma.product.update({
            where: { id },
            data: {
                available: false
            }
        })

        return `Product: ${product.name} is deleted.`
    }
}
